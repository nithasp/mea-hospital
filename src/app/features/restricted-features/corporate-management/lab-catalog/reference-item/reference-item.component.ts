import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";

import { LabItemForm } from "@shared/models/forms/corp-lab-item.form";
import { LabGroupFrom } from "@shared/models/forms/corp-lab-group.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";

import { CardComponent } from "@ui/cards/card/card.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { MatCardModule } from "@angular/material/card";

@Component({
	standalone: true,
	selector: "app-reference-item",
	templateUrl: "./reference-item.component.html",
	styleUrls: ["./reference-item.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		CardComponent,
		InputTextComponent,
		SelectComponent,
		MatCardModule
	]
})
export class ReferenceItemComponent {
	@Input() actionsName: string = "";
	@Input() referenceItemFormControl: FormGroup<LabItemForm> | FormGroup<LabGroupFrom>;

	public tmtFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "tmt_name"
	};

	constructor(private labCatalogService: CropLabCatalogWrapperService) {}

	tmtFilterApi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteTmt(filters);
	};
	keyWords: IChipInputs[] = [];
	addSearchKeyword(value: string) {
		this.keyWords.push({ value: value, id: this.keyWords.length });
	}

	editSearchKeyWord(chip: { chip: IChipInputs; value: string }) {
		console.log(chip.chip);
		const index = this.keyWords.indexOf(chip.chip);
		if (index >= 0) {
			this.keyWords[index].value = chip.value;
		}
	}
	removeSearchKeywords(chips: IChipInputs) {
		const index = this.keyWords.indexOf(chips);

		if (index >= 0) {
			this.keyWords.splice(index, 1);
		}
	}
}
