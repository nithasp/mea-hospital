import { of } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Input, TemplateRef } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { formatChipset } from "@shared/functions/utility.functions";
import { IPatientOrderMedicationFormInterface } from "@shared/models/forms/patient-order-medication.form";
import { IMedicationPrescriptionFormTemplate } from "@shared/models/forms/patient-order-medication-prescription.form";
import { IMedicationPrescriptionCondition } from "@shared/models/interfaces/http/IPatientOrderMedication";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-medication-info-block",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		GenericTableModule,
		ChipSetComponent,
		ButtonComponent,
		IconComponent,
		PopoverModule,
		IsEmptyPipe,
		BlockInfoComponent
	],
	templateUrl: "./medication-info-block.component.html",
	styleUrls: ["./medication-info-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class MedicationInfoBlockComponent implements AfterViewInit {
	@Input() medicationData: IPatientOrderMedicationFormInterface[];
	@Input() title: string = "";
	@Input() topContentTemplate: TemplateRef<any>;

	public columns: ITableColumn<IPatientOrderMedicationFormInterface>[] = [];

	constructor(private translocoService: TranslocoService) {}

	ngAfterViewInit() {
		setTimeout(() => {
			if(this.title === 'psychotropic_substance_schedule') {
				this.title = 'dispensation_list_of_psychotropic_substances_schedule'
			} else{
				this.title = 'dispensation_list_of_narcotic_substances_schedule'
			}
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "sNo"
			},
			{
				columnLabel: this.translocoService.selectTranslate("medication_name", {}, "shared"),
				valueFieldPath: null,
				fieldId: "medication_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "shared"),
				valueFieldPath: null,
				fieldId: "prescription_template"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "shared"),
				valueFieldPath: null,
				fieldId: "quantity",
				width: "10%",
				pinned: "right"
			}
		];
	}

	public formatKeywordData(templateData: IMedicationPrescriptionFormTemplate) {
		const chipArr = [];

		const routeCondition = this.getConditionValue(templateData.conditions, "route");
		const unitCondition = this.getConditionValue(templateData.conditions, "dispensing_unit");
		const frequencyCondition = this.getConditionValue(templateData.conditions, "frequency");
		const intakeCondition = this.getConditionValue(templateData.conditions, "pharmacy_intake_options");

		if (templateData.route_action_name) chipArr.push(templateData.route_action_name);
		if (routeCondition) chipArr.push(routeCondition);
		if (templateData.prescription_quantity)
			chipArr.push(`${templateData.prescription_quantity} ${templateData.prescription_unit_name}`);
		if (unitCondition) chipArr.push(unitCondition);
		if (templateData.frequency_name) chipArr.push(templateData.frequency_name);
		if (frequencyCondition) chipArr.push(frequencyCondition);
		if (templateData.intake_id_name)
			chipArr.push(`${templateData.intake_id_name}: ${templateData.intake_options_name?.join(",")}`);
		if (intakeCondition) chipArr.push(intakeCondition);

		return formatChipset(chipArr ?? []);
	}

	private getConditionValue(conditions: IMedicationPrescriptionCondition[], key: string) {
		return conditions.find(row => row.field === key)?.condition;
	}
}
