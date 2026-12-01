import { Pipe, PipeTransform } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { PayerCorpPricingItemsForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpManagementPayerPlanViewModel } from "@shared/models/view/corp-management-payer-plan.view";
import { map, Observable } from "rxjs";

@Pipe({
	name: "payerPlanDatasource",
	standalone: true
})
export class PayerPlanDatasourcePipe implements PipeTransform {
	transform(
		formControl: FormControl<Map<number, FormGroup<PayerCorpPricingItemsForm>> | null>,
		showingItemMap: Map<number, CorpManagementPayerPlanViewModel> = new Map()
	): Observable<PayerCorpPricingItemsForm[]> {
		// const array = Array.from(formControl.value!, ([key, value]) => value.controls).filter(element =>
		// 	showingItemMap.has(element.planId.value ?? 0)
		// );

		return formControl.valueChanges.pipe(
			map(res => {
				return Array.from(formControl.value!, ([key, value]) => value.controls).filter(element =>
					showingItemMap.has(element.planId.value ?? 0)
				);
			})
		);
	}
}
