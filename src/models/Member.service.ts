import MemberModel from "../schema/Member.model";
import {  MemberInput, Member, LoginInput, MemberUpdateInput } from "../libs/types/member";
import Errors, { HttpCode, Message } from "../libs/Error";
import { MemberStatus, MemberType } from "../libs/enums/member.enum";
import * as bcrypt from "bcryptjs";
import { shapeIntoMongooseObjectId } from "../libs/config";

class MemberService {
    private readonly memberModel;
    constructor() {
        this.memberModel = MemberModel;
    }

    private pickAllowedFields<T extends object>(
      input: T,
      allowedFields: string[]
    ): Partial<T> {
      const output: Partial<T> = {};
      allowedFields.forEach((field) => {
        if (Object.prototype.hasOwnProperty.call(input, field)) {
          (output as any)[field] = (input as any)[field];
        }
      });
      return output;
    }

/** SPA */
     
    public async getShop(): Promise<Member> {
      const result = await this.memberModel
        .findOne({memberType: MemberType.SHOP})
        .lean()
        .exec();
      
      if(!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

      return result;
    }

    public async signup(input: MemberInput): Promise<Member> {
      const salt = await bcrypt.genSalt();
      input.memberPassword = await bcrypt.hash(input.memberPassword, salt);

      try {
          const result = await this.memberModel.create(input);
          result.memberPassword = "";
          return result.toJSON();
        } catch (err) {
          console.error("Error, model:signup", err);
          throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);
        } 
    }
    public async login(input: LoginInput): Promise<Member> {
      const member = await this.memberModel
        .findOne(
          {memberNick: input.memberNick, memberStatus: { $ne: MemberStatus.DELETE} },        
          {memberNick: 1, memberPassword: 1, memberStatus: 1}
        )
        .exec();
      if (!member) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);
      else if(member.memberStatus === MemberStatus.BLOCK) {
        throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER)
      }
      
      const isMatch = await bcrypt.compare(
        input.memberPassword, 
        member.memberPassword
      );
      if(!isMatch) {
        throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);
      }

      return await this.memberModel.findById(member._id).lean().exec()
    }

    public async getActiveMemberById(memberId: any): Promise<Member> {
      const shapedMemberId = shapeIntoMongooseObjectId(memberId);
      const result = await this.memberModel
        .findOne({
          _id: shapedMemberId,
          memberStatus: MemberStatus.ACTIVE,
        })
        .lean()
        .exec();
      if(!result) throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

      return result;
    }

    public async getMemberDetail(member: Member): Promise<Member> {
      const memberId = shapeIntoMongooseObjectId(member._id);
      const result = await this.memberModel.
        findOne({_id: memberId, memberStatus: MemberStatus.ACTIVE})
        .exec();
      if(!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
      
      return result;
    }

    public async updateMember(
      member: Member, 
      input: MemberUpdateInput
    ): Promise<Member> {
      const memberId = shapeIntoMongooseObjectId(member._id);
      const allowedInput = this.pickAllowedFields(input, [
        "memberNick",
        "memberPhone",
        "memberAdress",
        "memberDesc",
        "memberImage",
      ]);
      if (!Object.keys(allowedInput).length) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);
      }
      const result = await this.memberModel
        .findOneAndUpdate(
          {_id: memberId, memberStatus: MemberStatus.ACTIVE},
          allowedInput,
          {new: true, runValidators: true}
        )
        .exec();
        if(!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

        return result;
    }

    public async getTopUsers(): Promise<Member[]> {
      const result = this.memberModel.find({
        memberStatus: MemberStatus.ACTIVE, 
        memberPoints: {$gte: 1},
      })
      .sort({ memberPoints: -1 }).limit(4)
      .exec();
      if(!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

      return result;
    }

    public async addUserPoint(member: Member, point: number): Promise<Member> {
      const memberId = shapeIntoMongooseObjectId(member._id);
      
      return await this.memberModel
        .findOneAndUpdate(
          {
            _id: memberId,
            memberType: MemberType.USER, 
            memberStatus: MemberStatus.ACTIVE 
          }, 
          { $inc: { memberPoints: point} },
          { new: true}
        )
        .exec();
    }
    


/** SSR */
    public async processSignup(input: MemberInput): Promise<Member> {
        const exist = await this.memberModel
          .findOne({memberType: MemberType.SHOP})
          .exec();  
        if (exist) throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);  
        console.log("before:", input.memberPassword);
        const salt = await bcrypt.genSalt();
        input.memberPassword = await bcrypt.hash(input.memberPassword, salt);
        console.log("after:", input.memberPassword);

        try {
          const result = await this.memberModel.create(input);
          result.memberPassword = "";
          return result;
        } catch (err) {
            throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
        }
        
    }
    public async processLogin(input: LoginInput): Promise<Member> {
      const member = await this.memberModel
        .findOne(
          {
            memberNick: input.memberNick,
            memberType: MemberType.SHOP,
            memberStatus: MemberStatus.ACTIVE,
          }, 
          {memberNick: 1, memberPassword: 1 }
        )
        .exec();
      if (!member) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);
      
      const isMatch = await bcrypt.compare(
        input.memberPassword, 
        member.memberPassword
      );
      if(!isMatch) {
        throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);
      }

      return await this.memberModel.findById(member._id).exec()
    }

    public async getUsers(): Promise<Member[]> {
       const result = await this.memberModel
         .find({memberType: MemberType.USER})
         .exec();
       if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
       
       return result;  
    }

    public async updateChosenUser(input: MemberUpdateInput): Promise<Member> {
      const memberId = shapeIntoMongooseObjectId(input._id);
      const allowedInput = this.pickAllowedFields(input, ["memberStatus"]);
      if (!Object.keys(allowedInput).length) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);
      }
      const result = await this.memberModel
         .findOneAndUpdate(
          {_id: memberId, memberType: MemberType.USER},
          allowedInput,
          {new: true, runValidators: true}
        )
         .exec();
       if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
       
       return result;  
    }
}

export default MemberService;
