import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IOperationReviewCount extends IConcurrencyRequestV2{
  scheduled: number;
  pending: number;
  cancelled: number;
  completed: number;
}