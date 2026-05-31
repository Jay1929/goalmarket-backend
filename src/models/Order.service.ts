import mongoose, { ClientSession, ObjectId } from "mongoose";
import OrderItemModel from "../schema/OrderItem.model";
import OrderModel from "../schema/Order.model";
import ProductModel from "../schema/Product.model";
import { Member } from "../libs/types/member";
import { Order, OrderInquiry, OrderItemInput, OrderUpdateInput } from "../libs/types/order";
import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors, { Message, HttpCode } from "../libs/Error";
import MemberService from "./Member.service";
import { OrderStatus } from "../libs/enums/order.enum";
import { ProductStatus } from "../libs/enums/product.enum";

class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly productModel;
  private readonly memberService;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.productModel = ProductModel;
    this.memberService = new MemberService();
  }

  public async createOrder(
    member: Member, 
    input: OrderItemInput[]
): Promise<Order> {
    if (!Array.isArray(input) || !input.length) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }

    const memberId = shapeIntoMongooseObjectId(member._id);
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const orderItems = await this.prepareOrderItems(input, session);
      const amount = orderItems.reduce((accumulator: number, item: OrderItemInput) => {
        return accumulator + item.itemPrice * item.itemQuantity;
      }, 0);
      const delivery = amount < 100 ? 5 : 0;

      const createdOrders = await this.orderModel.create([{
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        memberId: memberId,
      }], { session });
      const newOrder: Order = createdOrders[0];
      
      const orderId = newOrder._id;
      await this.recordOrderItem(orderId, orderItems, session);
      await session.commitTransaction();
      
      return newOrder;
    } catch(err) {
      await session.abortTransaction();
      console.log("Error, model: createOrder:", err);
      if (err instanceof Errors) throw err;
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    } finally {
      session.endSession();
    }
  }

  private validateOrderItem(item: OrderItemInput): void {
    if (!item.productId || !mongoose.Types.ObjectId.isValid(String(item.productId))) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
    if (!Number.isInteger(Number(item.itemQuantity)) || Number(item.itemQuantity) <= 0) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async prepareOrderItems(
    input: OrderItemInput[],
    session: ClientSession
  ): Promise<OrderItemInput[]> {
    input.forEach((item) => this.validateOrderItem(item));

    const productIds = input.map((item) => shapeIntoMongooseObjectId(item.productId));
    const products = await this.productModel
      .find({_id: {$in: productIds}})
      .session(session)
      .exec();
    const productMap = new Map(products.map((product: any) => [String(product._id), product]));
    const requestedQuantities = new Map<string, number>();

    input.forEach((item) => {
      const productId = String(item.productId);
      requestedQuantities.set(
        productId,
        (requestedQuantities.get(productId) ?? 0) + Number(item.itemQuantity)
      );
    });

    for (const [productId, quantity] of requestedQuantities.entries()) {
      const product = productMap.get(productId);
      if (!product || product.productStatus !== ProductStatus.PROCESS) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      }
      if (product.productLeftCount < quantity) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      }

      const updateResult = await this.productModel
        .updateOne(
          {
            _id: product._id,
            productStatus: ProductStatus.PROCESS,
            productLeftCount: {$gte: quantity},
          },
          {$inc: {productLeftCount: -quantity}},
          {session}
        )
        .exec();
      if (updateResult.modifiedCount !== 1) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      }
    }

    return input.map((item) => {
      const product = productMap.get(String(item.productId));
      if (!product) throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

      return {
        productId: shapeIntoMongooseObjectId(item.productId),
        itemQuantity: Number(item.itemQuantity),
        itemPrice: product.productPrice,
        itemSize: item.itemSize,
      };
    });
  }

  private async recordOrderItem(
    orderId: ObjectId, 
    input: OrderItemInput[],
    session: ClientSession
  ): Promise<void> {
    await this.orderItemModel.create(
      input.map((item: OrderItemInput) => ({
        ...item,
        orderId,
        productId: shapeIntoMongooseObjectId(item.productId),
      })),
      {session}
    );
  }

  public async getMyOrders(
    member: Member, 
    inquiry: OrderInquiry
): Promise<Order[]> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const matches = { memberId: memberId, orderStatus: inquiry.orderStatus};

    const result = await this.orderModel.
      aggregate([
        {$match: matches},
        {$sort: {updatedAt: -1}},
        {$skip: (inquiry.page - 1) * inquiry.limit },
        {$limit: inquiry.limit },
        {
          $lookup: {
              from: "orderItems",
              localField: "_id",
              foreignField: "orderId",
              as: "orderItems",
            },
        },
        {
          $lookup: {
            from: "products",
            localField: "orderItems.productId",
            foreignField: "_id",
            as: "productData"
          },
        },
      ])
      .exec();
      if(!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  };

  public async updateOrder(
    member: Member, 
    input: OrderUpdateInput
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id),
      orderId = shapeIntoMongooseObjectId(input.orderId),
      orderStatus = input.orderStatus;
    const result = await this.orderModel
      .findOneAndUpdate({
        memberId: memberId, 
        _id: orderId
      }, 
      {orderStatus: orderStatus}, 
      { new: true }
      )
      .exec();
    if(!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    
    // orderStatus Pause => PROCESS +1 point
    if(orderStatus === OrderStatus.PROCESS) {
      await this.memberService.addUserPoint(member, 1);
    }
    return result;
  }
}

export default OrderService;
