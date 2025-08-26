import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";

import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { RadiologyItemForm } from "@shared/models/forms/corp-radiology-item.form";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { avatarInitials } from "@shared/functions/utility.functions";

@Component({
	selector: "app-reference-item",
	templateUrl: "./reference-item.component.html",
	styleUrls: ["./reference-item.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class ReferenceItemComponent {
	@Input() referenceItemFormControl: FormGroup<RadiologyItemForm>;

	public tmtFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "tmt_name",
		is_active: 1
	};

	constructor(private radiologyCatalogService: RadiologyCatalogWrapperService) {}

	tmtFilterApi = (filters: ICommonFiltersV2 | any) => {
		return this.radiologyCatalogService.getAutoCompleteTmt(filters);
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
