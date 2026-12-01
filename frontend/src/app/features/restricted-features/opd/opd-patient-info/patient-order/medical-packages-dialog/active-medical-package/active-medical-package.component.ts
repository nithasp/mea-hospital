import {
	ChangeDetectionStrategy,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	QueryList,
	ViewChildren
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { PatientOrderLabOrderForm } from "@shared/models/forms/patient-order-lab.form";
import { PatientOrderMedicationOrderForm } from "@shared/models/forms/patient-order-medication.form";
import { PatientOrderProcedureOrderForm } from "@shared/models/forms/patient-order-procedure.form";
import { PatientOrderRadiologyOrderForm } from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderSupplyOrderForm } from "@shared/models/forms/patient-order-supply.form";
import { PatientOrderForm } from "@shared/models/forms/patient-order.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { PATIENT_ORDER_TOKEN } from "../../individual-order-tables/shared/patient-order.token";
import { IPatientOrder } from "../../individual-order-tables/shared/patient-order.interface";

@Component({
	selector: "app-active-medical-package",
	templateUrl: "./active-medical-package.component.html",
	styleUrls: ["./active-medical-package.component.scss"],
	changeDetection: ChangeDetectionStrategy.Default
})
export class ActiveMedicalPackageComponent implements OnInit {
	@Input({ required: true }) form: FormGroup<PatientOrderForm>;
	@Input({ required: true }) outletsList: AutoCompleteOption<IPatientOrderOutlet>[];
	@Input({ required: true }) severityList: IChipSet[];
	@Input({ required: true }) masterTypes: IPageableData<IMasterData>;
	@Input({ required: true }) staffTypes: IMasterData;
	@Input({ required: true }) medicationOrderCustomColumns: ITableColumn<FormGroup<PatientOrderMedicationOrderForm>>[];
	@Input({ required: true }) radiologyOrderCustomColumns: ITableColumn<FormGroup<PatientOrderRadiologyOrderForm>>[];
	@Input({ required: true }) labOrderCustomColumns: ITableColumn<FormGroup<PatientOrderLabOrderForm>>[];
	@Input({ required: true }) procedureAndServiceOrderCustomColumns: ITableColumn<
		FormGroup<PatientOrderProcedureOrderForm>
	>[];
	@Input({ required: true }) supplyOrderCustomColumns: ITableColumn<FormGroup<PatientOrderSupplyOrderForm>>[];
  @Input({required: true }) isCompleted: boolean;
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	@ViewChildren(PATIENT_ORDER_TOKEN) public patientOrderComponents: QueryList<IPatientOrder>;

	protected mode: "add" | "edit" = "edit";
	protected rowSelectionFormatter: ITableRowSelectionFormatter = {
		disabled: (rowData: any) => {
			return this.isCompleted || !rowData?.value?.meta_data?.remaining_quantity;
		}
	};

	constructor() {}

	ngOnInit() {}

	onRowSelectionChanged(data: any[]): void {
		this.rowSelectionChanged.emit(data);
	}
}
