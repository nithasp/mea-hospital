import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import {
	InventoryMasterSettingForm,
	InventoryMasterSettingFormModel
} from "@shared/models/forms/inventory-master-setting.form";
import { InventoryMasterSettingPayload } from "@shared/models/payload/inventory-master-setting.payload";
import { InventoryMasterSettingViewModel } from "@shared/models/view/inventory-master-setting.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { finalize, Subject, takeUntil } from "rxjs";

@Component({
	selector: "app-tab-base",
	templateUrl: "./tab-base.component.html",
	styleUrls: ["./tab-base.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class TabBaseComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;

	private unSub$: Subject<void> = new Subject<void>();
	public paramsConfig: any = {
		type: "",
		module: "inventory"
	};
	private settingData: InventoryMasterSettingViewModel;

	public settingDataForm: FormGroup<InventoryMasterSettingForm>;
	private formService;
	public settingType: string;
	public settingTypeEnum = Object.freeze({
		alertBeforeExpire: "alert-before-expire",
		fineRatePerDay: "fine-rate-per-day",
		vatCharge: "vat-charge"
	});
	public messageMaxChar = TEXT_AREA_MAX_CHARS;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private otherSetupStateService: InventoryMasterOtherSetupStateService,
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private router: Router,
    private breadcrumbV2: BreadcrumbV2Helper,
	) {
		super();
		this.otherSetupStateService.resetState();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.settingType = this.router.url.split("/").pop() ?? "";
		this.settingDataForm = this.fb.group<InventoryMasterSettingForm>(new InventoryMasterSettingForm());
		if (this.settingType === this.settingTypeEnum.fineRatePerDay) {
			this.settingDataForm.controls.value_number.clearValidators();
			this.settingDataForm.controls.value_double.setValidators([Validators.required]);
		}

		this.otherSetupStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.settingDataForm.markAllAsTouched();

				const isFormValid = this.settingDataForm.valid;

				!isFormValid ? this.utilityService.scrollToError() : this.saveSettingData();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
      this.setBreadcrumbV2();
			this.loadSettingData();
		}, TABLE_LOAD_DELAY);
	}

	public hasChanges() {
		return this.formService.justCompareValues(this.settingDataForm.value);
	}

  public saveChanges() {
    const isFormValid = this.settingDataForm.valid;
      
    !isFormValid ? this.utilityService.scrollToError() : this.saveSettingData();
	}


	public loadSettingData() {
		this.isLoading = true;

		this.paramsConfig.type = this.settingTypePayload;

		this.otherSetupWrapperService
			.getSettingData(this.paramsConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.settingData = response ?? {};
					this.otherSetupStateService.setUpdatedAtInfo({
						at: this.settingData?.updated_at ?? "",
						by: this.settingData?.updated_by_name ?? "N/A"
					});

					const mappedData = InventoryMasterSettingFormModel.mapFromViewModel({
						...this.settingData,
            is_active: 1,
						type: this.settingTypePayload,
						module: "inventory"
					});

					this.settingDataForm.patchValue(mappedData);
					this.formService.setInitialFormValue(this.settingDataForm.getRawValue());
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public saveSettingData() {
		if (this.formService.compareValues(this.settingDataForm.getRawValue())) {
			return;
		}
    
		const payload: InventoryMasterSettingPayload = InventoryMasterSettingPayload.mapFromFormModel(
			this.settingDataForm.value as InventoryMasterSettingFormModel
		);

		this.otherSetupWrapperService
			.saveSettingData(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadSettingData())
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"setting_updated_successfully",
						{},
						"inventoryMasterOtherSetup"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private get settingTypePayload(): string {
		switch (this.settingType) {
			case this.settingTypeEnum.alertBeforeExpire:
				return "alert";
			case this.settingTypeEnum.fineRatePerDay:
				return "fine_per_day";
			case this.settingTypeEnum.vatCharge:
				return "vat_charge";
			default:
				return "";
		}
	}

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate(this.settingType.split("-").join("_"), {}, "inventoryMasterOtherSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("other_setup", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				},
        {
					label: this.translocoService.selectTranslate(this.settingType.split("-").join("_"), {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}/${this.settingType}`
				}
			]
		});
	}

	override ngOnDestroy() {
		this.otherSetupStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
