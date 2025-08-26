import { finalize, Observable, of, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LabGroupFrom, LabGroupFromModal } from "@shared/models/forms/corp-lab-group.form";
import { CropLabGroupPayload } from "@shared/models/payload/crop-lab-group";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabGroupWrapperService } from "@shared/services/local-services/wrapper/corp-lab-group-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { LabGroupFormComponent } from "./lab-group-form/lab-group-form.component";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-lab-group-create",
	templateUrl: "./lab-group-create.component.html",
	styleUrls: ["./lab-group-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabGroupCreateComponent
	extends BaseComponent
	implements OnInit, AfterViewInit, OnDestroy, IConfirmationGuard
{
	public labGroupFormGroup: FormGroup<LabGroupFrom>;
	public isLoading = false;
	public waitingTimeUnit: AutoCompleteOption<any>[] = [];
	public labGroupId: string;
	public keyWords: IChipInputs[] = [];
	public disableHistory: boolean = true;
	public disableRequiredForm: boolean = true;
	public updated_at: string;
	public updated_by: string;
	@ViewChild("labItemFrom") labItemFrom: LabGroupFormComponent;
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
	public noChanges: boolean;
	private _nextRoute: string;

	constructor(
		private labGroupService: LabGroupWrapperService,
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute,
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private router: Router,
		private cdRef: ChangeDetectorRef,
		private sharedWrapperService: SharedWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		private _confirmationGuard: ConfirmationGuard
	) {
		super();

		this._confirmationGuard.component = this;

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this._nextRoute = res.url;
		});
	}

	public get customCondition$() {
		return this.labGroupId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this._nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.labCatalog}/lab-group/0/pricing`
							? of(this.labGroupFormGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.labGroupFormGroup.invalid && Number(this.labGroupId ?? 0) === 0) {
							this.labGroupFormGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	public hasChanges(): boolean {
		return this._nextRoute ? !this.labGroupFormGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitLabItem(true);
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (!isNaN(params.id)) this.labGroupId = params.id;
		});
		this.labGroupFormGroup = this.fb.group<LabGroupFrom>(new LabGroupFrom());
		this.setBreadcrumbV2();
		this.getEnumData(EnumTypesApiEnum.TIME_UNIT);
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();

		this.catalogPricingStateService.setItemFormData(this.labGroupFormGroup);
	}

	get isEdit() {
		return Boolean(this.labGroupId);
	}

	ngAfterViewInit(): void {
		this.initializeForm();
		setTimeout(() => {
			this.labItemFrom.labGroupItemFrom = this.labGroupFormGroup;
		}, TABLE_LOAD_DELAY);
	}

	initializeForm() {
		this.keyWords = [];
		if (this.labGroupId) {
			this.labGroupService.getLabGroupById(this.labGroupId).pipe(this.pickFirstOrUntil()).subscribe({
				next: response => {
					this.updated_at = response.updated_at ?? "";
					this.updated_by = response.updated_by_name ?? "";
					const mappedData = LabGroupFromModal.mapFromViewModel(response);
					response.search_keyword.map((keywords: string) => {
						this.keyWords.push({
							id: keywords,
							value: keywords
						});
					});
					this.disableHistory = !response.check_history;
					this.labGroupFormGroup = this.fb.group<LabGroupFrom>(new LabGroupFrom());
					this.disableRequiredForm = !response.required_form_status;
					this.labGroupFormGroup.patchValue(mappedData as any);
					this.formService.setInitialFormValue(mappedData);
					//TODO: for the value changes fail cases
					this.labGroupFormGroup.controls.no_expiry.patchValue(this.labGroupFormGroup.controls.no_expiry.value);
					this.labItemFrom.labItemsSelectedIds = [...response.lab_items];
					response.lab_group_items_obj.length ? this.setLabItem(response.lab_group_items_obj) : "";
					this.cdRef.detectChanges();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		} else {
			if (this.catalogPricingStateService.currentItemFormDataValue) {
				this.labGroupFormGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			}
		}
	}

	getEnumData(enum_type: string) {
		let filters: any = {
			enum_type: enum_type
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (enum_type === EnumTypesApiEnum.TIME_UNIT) this.waitingTimeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onSubmitLabItem(isReturn: boolean = false) {
		this.labGroupFormGroup.markAllAsTouched();
		this.noChanges=this.labGroupFormGroup.pristine;
		if (this.labGroupFormGroup.invalid) {
			return;
		}
		this.isLoading = true;
		const payload = CropLabGroupPayload.mapFromFormModel(this.labGroupFormGroup.getRawValue() as LabGroupFromModal);

		// HOTFIX: The confimation guard did not wait for save function to be done before re-initialize component.
		if (isReturn) {
			return this.updateLabGroupObs(payload);
		}

		if (!this.labGroupId) {
			this.addLabGroup(payload);
		} else {
			this.updateLabGroup(payload);
		}

		return;
	}

	private addLabGroup(payload: CropLabGroupPayload) {
		this.router.navigate([`/corporate-management/lab-catalog/lab-group/0/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.labGroupService.addLabGroup(payload).subscribe({
		// 		next: res => {
		// 			const successMessage = this.translocoService.translate(
		// 				"lab_group_create_successfully",
		// 				{},
		// 				"corporateManagement"
		// 			);
		// 			this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-group`);
		// 			this.utilityService.showSnackBarCloseLabel(successMessage);
		// 		},
		// 		error: err => {
		// 			this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 		}
		// 	});
		// } else {
		// 	this.router.navigate([`/corporate-management/lab-catalog/lab-group/0/pricing`]);
		// }
	}

	private updateLabGroup(payload: CropLabGroupPayload) {
		if(this.noChanges){
			const NoChangesMsg =this.translocoService.translate(
				"no_record_to_save",
				{},
				"corporateManagement"
			);
			this.utilityService.displayErrorSnackbarWithMessage(NoChangesMsg);
      return
		}
		this.labGroupService.updateLabGroup(this.labGroupId, payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				this.isSaved = true;
				const successMessage = this.translocoService.translate(
					"lab_group_updated_successfully",
					{},
					"corporateManagement"
				);
				this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-group`);
				this.utilityService.showSnackBarCloseLabel(successMessage);
			},
			error: err => {
				this.isSaved = false;
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	private updateLabGroupObs(payload: CropLabGroupPayload) {
		if(this.noChanges){
			const NoChangesMsg =this.translocoService.translate(
				"no_record_to_save",
				{},
				"corporateManagement"
			);
			this.utilityService.displayErrorSnackbarWithMessage(NoChangesMsg);
			return;
		}
		return this.labGroupService.updateLabGroup(this.labGroupId, payload).pipe(
			tap({
				next: res => {
					this.isSaved = true;
					const successMessage = this.translocoService.translate(
						"lab_group_updated_successfully",
						{},
						"corporateManagement"
					);
					this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-group`);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.isSaved = false;
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			})
		);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("lab_group", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog"
				},
				{
					label: this.translocoService.selectTranslate("lab_catalog", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog"
				},
				{
					label: this.translocoService.selectTranslate("lab_group", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog/lab-group"
				}
			]
		});
	}

	private setLabItem(data: any) {
		this.labItemFrom.labGroupArray = [...data];
		this.labItemFrom.dataSource = this.labItemFrom.labGroupArray;
		this.labItemFrom.dataSource.map((data: any) => {
			data.id = data.id;
			data.excludeItems = this.labItemFrom.excludeItems(data.id);
		});
		this.labItemFrom.table.renderRows();
	}
}
