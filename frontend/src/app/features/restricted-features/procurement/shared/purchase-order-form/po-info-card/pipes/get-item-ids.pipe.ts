import { Pipe, PipeTransform } from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";
import { ItemFormModel } from "@shared/models/forms/procurement-incoming-pr.form";
import { map, Observable } from "rxjs";

@Pipe({
	name: "getItemIds$"
})
export class GetItemIdsPipe implements PipeTransform {
	transform(formArray: FormArray<FormGroup<ItemFormModel>>, selfId: number): Observable<any> {
		return formArray.valueChanges.pipe(
			map(element => element.filter(item => item.item_id !== selfId).map(item => item.item_id ?? 0))
		);
	}
}
