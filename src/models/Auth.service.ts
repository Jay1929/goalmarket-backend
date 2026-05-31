import Errors, { HttpCode, Message } from "../libs/Error";
import { AUTH_TIMER } from "../libs/config";
import { Member } from "../libs/types/member";
import jwt from "jsonwebtoken";

export interface AuthTokenPayload {
  _id: string;
  memberType: string;
  memberStatus: string;
  memberNick: string;
}

class AuthService {
  private readonly secretToken; 
  constructor() {
    this.secretToken = process.env.SECRET_TOKEN as string;
  }

  public async createToken(payload: Member) {
    return new Promise((resolve, reject) => {
      const duration  = `${AUTH_TIMER}h`;
      const tokenPayload: AuthTokenPayload = {
        _id: String(payload._id),
        memberType: payload.memberType,
        memberStatus: payload.memberStatus,
        memberNick: payload.memberNick,
      };
      jwt.sign(
        tokenPayload, 
        process.env.SECRET_TOKEN as string, 
        {
          expiresIn: duration
        }, 
        (err, token) => {
          if(err) reject(new Errors(HttpCode.UNAUTHORIZED, Message.TOKEN_CREATION_FAILED)
        );
        else resolve(token as string);
        }
      );
    });
  }

  public async checkAuth(token: string): Promise<AuthTokenPayload> {
    const result = (await jwt.verify(
      token, 
      this.secretToken 
    )) as AuthTokenPayload;
    console.log(`--- [AUTH] memberNick: ${result.memberNick} ---`);
    return result;
  }
}

export default AuthService;
