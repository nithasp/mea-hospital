import { finalize } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CategoryViewModel, SubCategoryViewModel } from "@shared/models/view/category.view";

@Component({
	selector: "app-drug-group",
	templateUrl: "./drug-group.component.html",
	styleUrls: ["./drug-group.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class DrugGroupComponent extends BaseComponent implements OnInit {
	@Input() drugGroupFromControl: FormGroup<CorpPharmacyItemForm>;

	public drugControlTypeLoading: boolean = false;
	public drugFamilyFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		module: "pharmacy",
		is_active: 1
	};

	public drugTypeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		module: "pharmacy",
		is_active: 1
	};

	public drugControlType: AutoCompleteOption<any>[] = [];
	public drugFormulatorType: AutoCompleteOption<any>[] = [];

	constructor(
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		this.getDrugControlType();
		this.getDrugFormulatorType();
	}

	public drugFamilyApi = (filter: ICommonFiltersV2 | any) => {
		filter.is_active = 1
		return this.corpPharmacyCatalogService.getDrugFamilyForAutoComplete(filter);
	};

	public drugTypeApi = (filter: ICommonFiltersV2 | any) => {
		filter.is_active = 1
		return this.corpPharmacyCatalogService.getDrugTypeForAutoComplete(filter);
	};

  public get categoryData(): CategoryViewModel {
		return this.drugGroupFromControl.controls.inventory_item_info.value?.category ?? {} as any
	}

  public get subCategoryData(): SubCategoryViewModel {
		return this.drugGroupFromControl.controls.inventory_item_info.value?.sub_category ?? {} as any
	}

	private getDrugControlType() {
		this.corpPharmacyCatalogService
			.getAuoCompleteDrugControl()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.drugControlTypeLoading = false))
			)
			.subscribe({
				next: response => {
					this.drugControlType = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getDrugFormulatorType() {
		this.corpPharmacyCatalogService
			.getAuoCompleteDrugFormulatorType()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.drugControlTypeLoading = false))
			)
			.subscribe({
				next: response => {
					if (response) {
						this.drugFormulatorType = response;
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
