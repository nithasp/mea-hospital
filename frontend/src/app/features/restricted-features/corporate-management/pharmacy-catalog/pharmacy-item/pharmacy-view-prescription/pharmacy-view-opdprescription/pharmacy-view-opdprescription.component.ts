import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-pharmacy-view-opdprescription",
	templateUrl: "./pharmacy-view-opdprescription.component.html",
	styleUrls: ["./pharmacy-view-opdprescription.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipStatusComponent, ChipSetComponent]
})
export class PharmacyViewOPDPrescriptionComponent implements OnInit {
	@Input() viewModalData: any;

	public actionDetails: IChipSet[];
	public actionDetailsLocal: IChipSet[];
	public dispensingQuantity: IChipSet[];
	public frequency: IChipSet[];
	public frequencyLocal: IChipSet[];
	public intakeOption: IChipSet[];
	public intakeOptionLocal: IChipSet[];

	ngOnInit(): void {
		this.getActionDetails();
		this.getDispensingQuantity();
		this.getFrequency();
		this.getIntakeOption();
	}

	public formatKeyWords(row: any) {
		const typeList = Array.isArray(row.prescription_conditions)
			? row.prescription_conditions
			: row.prescription_conditions.split(",");
		let formateTypeList = typeList?.map((ele: any) => {
			return { id: ele.id, value: ele.condition };
		});

		for (let index = 0; index < typeList.length; index++) {
			const element = typeList[index];
			let keyIndex = formateTypeList.findIndex((conditionData: any) => conditionData.value === element.field);
			if (element.position && element.field) {
				formateTypeList.splice(keyIndex, 0, { id: element.id, value: element.condition });
			}
		}
		return formateTypeList.filter(
			(conditionData: any, index: number, array: any) =>
				array.findIndex((t: any) => t.value == conditionData.value) == index
		);
	}

	public getActionDetails() {
		const actionDetails = this.viewModalData.prescription_templates.opd_prescription?.action_obj;
		this.actionDetails = [{ id: 1, value: actionDetails.action_name }];
		this.actionDetailsLocal = [{ id: 1, value: actionDetails.action_name_local }];
	}

	public getDispensingQuantity() {
		const dispensingQuantity = this.viewModalData.prescription_templates.opd_prescription?.dispensing_quantity;
		this.dispensingQuantity = [{ id: 1, value: dispensingQuantity }];
	}

	public getFrequency() {
		const Frequency = this.viewModalData.prescription_templates.opd_prescription?.frequency_obj;
		this.frequency = [{ id: 1, value: Frequency.frequency_name }];
		this.frequencyLocal = [{ id: 1, value: Frequency.frequency_name_local }];
	}

	public getIntakeOption() {
		const intake = this.viewModalData.prescription_templates.opd_prescription?.intake_obj;
		let intakeOptionLabel = [intake.intake_name + ":"];
		let intakeOptionLabelLocal = [intake.intake_name_local + ":"];
		const option = this.viewModalData.prescription_templates.opd_prescription?.options_obj;
		option?.map((option: any) => {
			intakeOptionLabel.push(option.option_name);
			intakeOptionLabelLocal.push(option.option_name_local);
		});
		this.intakeOption = [{ id: 1, value: intakeOptionLabel.toString() }];
		this.intakeOptionLocal = [{ id: 1, value: intakeOptionLabelLocal.toString() }];
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
