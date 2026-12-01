import { BehaviorSubject} from "rxjs";

import { Injectable } from "@angular/core";
import { CorpSupplyItemFormModel } from "@shared/models/forms/corp-supply-item.form";



@Injectable({ providedIn: "root" })
export class CatalogSupplyStateService {
	public _supplyItemFormData$ = new BehaviorSubject<CorpSupplyItemFormModel| null >(null);
  public _supplyId$ = new BehaviorSubject<number | null>(null);
  public _supplyGetLoaded$ = new BehaviorSubject<boolean>(false);


  // get supplyId(){
  //   return this._supplyId$.value;
  // }

  get currentSupplyItemFormData$() {
		return this._supplyItemFormData$.value;
	}

  get currentSupplyGetLoadStatus(){
    return this._supplyGetLoaded$.value;
  }

  setSupplyItemFormData(currentSupplyItem: CorpSupplyItemFormModel | null) {
		this._supplyItemFormData$.next(currentSupplyItem);
	}

  // setSupplyId(id: number | null){
  //   this._supplyId$.next(id);
  // }

  setSupplyGetLoaded(status: boolean){
    this._supplyGetLoaded$.next(status);
  }

  
}