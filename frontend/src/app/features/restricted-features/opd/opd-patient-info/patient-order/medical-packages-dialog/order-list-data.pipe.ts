import { Pipe, PipeTransform } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { PatientOrderCustomOrderForm } from "@shared/models/forms/patient-order-custom.form";
import { PatientOrderLabOrderForm } from "@shared/models/forms/patient-order-lab.form";
import { PatientOrderMedicationOrderForm } from "@shared/models/forms/patient-order-medication.form";
import { PatientOrderNutritionForm } from "@shared/models/forms/patient-order-nutrition.form";
import { PatientOrderProcedureOrderForm } from "@shared/models/forms/patient-order-procedure.form";
import { PatientOrderRadiologyOrderForm } from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderSupplyOrderForm } from "@shared/models/forms/patient-order-supply.form";

@Pipe({
	name: "orderListData",
	standalone: true
})
export class OrderListDataPipe implements PipeTransform {
	transform(
		form:
			| FormGroup<PatientOrderRadiologyOrderForm>
			| FormGroup<PatientOrderLabOrderForm>
			| FormGroup<PatientOrderProcedureOrderForm>
			| FormGroup<PatientOrderSupplyOrderForm>
			| FormGroup<PatientOrderMedicationOrderForm>
			| FormGroup<PatientOrderNutritionForm>
			| FormGroup<PatientOrderCustomOrderForm>
	): any {
		return form.value.items?.map(element => element.meta_data);
	}
}
