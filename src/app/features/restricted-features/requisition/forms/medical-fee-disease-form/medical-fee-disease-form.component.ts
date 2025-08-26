import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { numberToCurrency } from "@shared/functions/utility.functions";

import { DiseaseViewModel } from "../../../setting/core/models/views/disease.view";
import { IMedical } from "../../core/interfaces/http/IMedical";
import { AddMedicalFeeDiseaseModalComponent } from "../../modals/add-medical-fee-disease-modal/add-medical-fee-disease-modal.component";

@Component({
	selector: "app-medical-fee-disease-form",
	templateUrl: "./medical-fee-disease-form.component.html",
	styleUrls: ["./medical-fee-disease-form.component.scss"]
})
export class MedicalFeeDiseaseFormComponent extends BaseComponent {
	@Input() medicalFeesDiseaseList: IMedical[];
	@Input() diseaseOption: DiseaseViewModel[];
	@Input() isCreateMode: boolean;
	@Input() isViewMode: boolean;
	@Input() isEditMode: boolean;
	@Input() defaultMedicalAmount: number | null | undefined;

	@Output() removeFromListEvent = new EventEmitter<number>();

	numberToCurrency = numberToCurrency;

	constructor(private matDialog: MatDialog) {
		super();
	}

	openAddExpenseDisease(mode: string, rowData?: IMedical, index: number = -1) {
		const hasDefaultMedicalAmount =
			mode === "create" ? (this.defaultMedicalAmount ? this.defaultMedicalAmount : undefined) : undefined;
		this.matDialog
			.open(AddMedicalFeeDiseaseModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					diseaseOption: this.diseaseOption,
					isCreateMode: mode === "create",
					isViewMode: mode === "view",
					isEditMode: mode === "edit",
					rowData,
					defaultMedicalAmount: hasDefaultMedicalAmount
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { data, isEditMode, isRemoveFromList } = response;
					if (data) {
						console.log("data==>", data);
						if (isEditMode) {
							if (index !== -1) this.medicalFeesDiseaseList[index] = { ...data, id: rowData?.id };
						} else {
							this.medicalFeesDiseaseList.push({ ...data });
						}
					}
					if (isRemoveFromList) {
						this.onRemoveFromListEvent(index);
					}
				}
			});
	}

	onRemoveFromListEvent(index: number) {
		this.removeFromListEvent.emit(index);
	}
}
