import { Observable } from "rxjs";

export interface IAnesthetistOperationForm <T = any>{
  save(): Observable<T>
}