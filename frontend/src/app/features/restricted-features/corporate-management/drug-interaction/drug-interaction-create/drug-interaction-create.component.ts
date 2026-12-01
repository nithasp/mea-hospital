import { finalize, map } from "rxjs";
import moment from "moment";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TAB_LOAD_DELAY } from "@shared/constants/utility";
import { CorpDrugInteractionForm, CorpDrugInteractionFormModal } from "@shared/models/forms/corp-drug-interaction.form";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpDrugInteractionWrapperService } from "@shared/services/local-services/wrapper/corp-drug-interaction-wrapper.service";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { formatLocalDateTime } from "@shared/functions";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-drug-interaction-create",
	templateUrl: "./drug-interaction-create.component.html",
	styleUrls: ["./drug-interaction-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpDrugInteraction" }]
})
export class DrugInteractionCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	public corpInfoFormGroup: FormGroup<CorpDrugInteractionForm>;
	public corpItemId: number;
	public isLoading: boolean = false;
	public isEdit: boolean = false;
	public updatedAt: string = "";
	public updatedBy: string = "";
	itemOneId = null;
	itemTwoId = null;

  public itemNameFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "item_id,item_name,generic_name,search_keyword,drug_category,drug_sub_category,drug_family,drug_type"
	};
	// TODO:: Mockup for selection
	severityOptions: Array<any> = [
		{
			id: 1,
			value: "Mild",
			data: null
		},
		{
			id: 2,
			value: "Moderate",
			data: null
		},
		{
			id: 3,
			value: "Severe",
			data: null
		},
		{
			id: 4,
			value: "Fatal",
			data: null
		}
	];

	radioData = [
		{
			value: "Drug interaction type",
			label: "Drug Interaction Type",
			checked: false
		},
		{
			value: "Drug incompatibility",
			label: "Drug Incompatibillity",
			checked: false
		}
	];

	childOptions: Array<any> = [];
	public showChildOptions: boolean = false;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private wrapperService: CorpDrugInteractionWrapperService,
		private formService: FormService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		private router: Router
	) {
		super();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TAB_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params?.id) {
				this.corpItemId = Number(params.id);
				this.isEdit = true;
			}
		});
		this.initializeForm();
	}

  public getDrugItems = (filters: ICommonFiltersV2 | any) => {
		return this.pharmacyItemWrapperService.getPharmacyItemForAutocomplete(filters);
	};

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("drug_interaction_detail", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("pharmacy", {}, "breadcrumb"),
					url: "/corporate-management/drug-interaction"
				},
				{
					label: this.translocoService.selectTranslate("drug_interaction", {}, "breadcrumb"),
					url: "/corporate-management/drug-interaction"
				},
				{
					label: this.translocoService.selectTranslate("drug_interaction_detail", {}, "breadcrumb"),
					url: "/corporate-management/drug-interaction/create"
				}
			]
		});
	}

	private initializeForm() {
		this.corpInfoFormGroup = this.fb.group<CorpDrugInteractionForm>(new CorpDrugInteractionForm());
		if (this.corpItemId) {
			this.isLoading = true;
			this.fetchItem(this.corpItemId);
		}
	}

	private fetchItem(id: number): void {
		this.wrapperService.getItemById(id).pipe(this.pickFirstOrUntil()).subscribe(data => {
			const mappedData = CorpDrugInteractionFormModal.mapFromViewModel(data);
			this.corpInfoFormGroup.patchValue(mappedData);
			this.itemOneId = data.drug_item_id_a.id;
			this.itemTwoId = data.drug_item_id_b.id;

			const interactionType = data.drug_interaction_type;
			this.corpInfoFormGroup.controls["drug_interaction_type"].setValue(interactionType);
			const drugSeverity = data.drug_severity.id;
			this.corpInfoFormGroup.controls["drug_severity"].setValue(drugSeverity);
			this.corpInfoFormGroup.controls["drug_item_name_a"].setValue(this.itemOneId);
			this.corpInfoFormGroup.controls["drug_item_name_b"].setValue(this.itemTwoId);
			this.corpInfoFormGroup.controls["start_date"].setValue(
				moment(data.start_date, "DD-MM-YYYY").format("YYYY-MM-DD")
			);
      this.updatedAt = data?.updated_at ? formatLocalDateTime(data?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
			this.updatedBy = data?.updated_by_name;

			this.formService.setInitialFormValue(this.corpInfoFormGroup.getRawValue());
			this.isLoading = false;
		});
	}

	public onSubmitInfo() {
		this.corpInfoFormGroup.markAllAsTouched();
		if (this.corpInfoFormGroup.invalid) return;
		this.isLoading = true;

		let payload: any = CorpDrugInteractionFormModal.mapFromViewModel(this.corpInfoFormGroup.getRawValue() as any);
		payload.drug_item_a = this.itemOneId;
		payload.drug_item_b = this.itemTwoId;

		if (!this.corpItemId) {
			this.create(payload);
		} else {
			this.update(payload);
		}
	}

	private create(payload: any) {
		this.wrapperService
			.addItem(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("item_create_successfully", {}, "corpDrugInteraction");
					this.router.navigateByUrl(`/corporate-management/drug-interaction`);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private update(payload: any) {
		this.wrapperService
			.updateItem(this.corpItemId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate(
						"item_updated_successfully",
						{},
						"corpDrugInteraction"
					);
					this.router.navigateByUrl(`/corporate-management/drug-interaction`);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public updateValidity() {
		this.corpInfoFormGroup.updateValueAndValidity();
	}

	onItemOneChange(event: any) {
		this.itemOneId = event.id;
	}

	onItemTwoChange(event: any) {
		this.itemTwoId = event.id;
	}

	public routeToBack() {
		this.router.navigate([`/corporate-management/drug-interaction`]);
	}
}
