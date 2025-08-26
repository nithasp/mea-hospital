import { ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators, FormControl, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY, TEXT_FIELD_MAX_CHARS, MODAL_WIDTH_SM } from "@shared/constants/utility";

import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { ExpireCountTypeEnum } from "@shared/enums/inventory-master.enum";

import { finalize, forkJoin, of } from "rxjs";

import { ButtonComponent } from "@ui/button/button.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IconComponent } from "@ui/icon/icon.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryStockBalanceWrapperServices } from "@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service";
import { InventoryStockBalanceHttpServices } from "@shared/services/local-services/http/inventory-stock-balance-http.service";
import { getCurrentDateTime, addDuration } from "@shared/functions";
//IInventoryStockBalancePrepackStickerForm
import {
	IInventoryStockBalancePrepackStickerForm,
	InventoryStockBalancePrepackStickerForm
} from "@shared/models/forms/inventory-stock-balance.form";
import { InventoryStockBalancePrepackStickerPayload } from "@shared/models/payload/inventory-stock-balance-prepack-sticker.payload";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";

import { ReportsLanguageService } from "src/app/features/restricted-features/report/shared/services/language.service";
import { MatSelectModule } from "@angular/material/select";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";

@Component({
	selector: "app-prepack-sticker",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		GenericTableModule,
		ReactiveFormsModule,
		MatSelectModule,
		MatFormFieldModule,
		MatDialogModule,
		MatIconModule,
		SelectComponent,
		ButtonComponent,
		TextInfoComponent,
		InputTextComponent,
		DialogComponent,
		IconComponent
	],
	providers: [
		InventoryStockBalanceHttpServices,
		InventoryStockBalanceWrapperServices,
		InventoryMasterInventoryItemHttpServices,
		InventoryMasterInventoryItemWrapperServices
	],
	templateUrl: "./prepack-sticker.component.html",
	styleUrl: "./prepack-sticker.component.scss"
})
export class PrepackStickerComponent extends BaseComponent implements OnInit {
	public isLoading: boolean = false;
	public columns: any[] = [];
	public form: FormGroup;

	private formService;
	public enumTypeIds: { [key in ExpireCountTypeEnum]?: number } = {};
	public expireCountOptions: Array<AutoCompleteOption<any>> = [];
	public prepackStickerForm: FormGroup<IInventoryStockBalancePrepackStickerForm> = new FormGroup(
		new InventoryStockBalancePrepackStickerForm()
	);
	public reportTypeFormControl: FormControl<any> = new FormControl();
	public inventoryTypeId: number;
	public inventoryType: string;
	public allInventoryTypes: Array<AutoCompleteOption<any>>;
	public enumInventoryType: string;
	public enumDataLoaded: boolean = false;
	public expireDateString: string = "";

  public stockOverview: number;
	public selectedLangs: any;
	public selectedLangCode: string = "en";

	public languageValue = [
		{ name: "english", flagIcon: "flags-en", value: "en" },
		{ name: "thai", flagIcon: "flags-th", value: "th" }
	];

	@ViewChild("itemInfoList") itemInfoList: SelectComponent;

	constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private matDialogRef: MatDialogRef<PrepackStickerComponent>,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private fb: FormBuilder,
		private router: Router,
		@Inject(MAT_DIALOG_DATA) public data: {stockId: number, inventoryType: string },
		private cdr: ChangeDetectorRef,
		private inventoryMasterWrapperInventoryItemService: InventoryMasterInventoryItemWrapperServices,
		private languageService: ReportsLanguageService,
		private inventoryStockBalanceWrapperServices: InventoryStockBalanceWrapperServices
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.form = this.fb.group({ itemQtyList: this.fb.array([]) });
		this.inventoryType = this.data.inventoryType;
    this.stockOverview = this.data?.stockId;   
		if (this.inventoryType == "equipment-asset") {
			this.enumInventoryType = InventoryTypeEnum.EQUIPMENT_AN_ASSET;
		} else {
			this.enumInventoryType = this.inventoryType;
		}
		this.selectedLangs = this.languageValue[0];
		this.selectedLangCode = this.selectedLangs?.value;
		this.languageService.setSelectedLanguage(this.selectedLangs);

		this.reportTypeFormControl.valueChanges.subscribe(value => {
			this.selectedLangs = this.languageValue[0];
			this.selectedLangCode = this.selectedLangs?.value;
			this.cdr.markForCheck();
		});
		this.addRow();
	}
	get rowsData(): FormArray {
		return this.form.get("itemQtyList") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getEnumData();
		}, TABLE_LOAD_DELAY);
	}

	public loadDropdownAPI() {
		this.itemInfoList?.loadDataFromServerV2();
	}

	onLanguageSelect(selectedLang: any) {
		this.selectedLangs = selectedLang;
		this.selectedLangCode = this.selectedLangs?.value;
		this.languageService.setSelectedLanguage(this.selectedLangs);
		this.loadDropdownAPI();
		this.cdr.markForCheck();
		this.prepackStickerForm.controls.lang_code.setValue(this.selectedLangCode);
		this.prepackStickerForm.updateValueAndValidity();
	}

	public onitemInfoInitialValueSet(data?: AutoCompleteOption<any>): void {}

	public itemInfoDropDownApi = (filters: ICommonFiltersV2 | any) => {
		if (!this.inventoryTypeId) {
			return of([]);
		}
		filters.inventory_type = [this.inventoryTypeId];
    	filters.stock_overview = this.stockOverview;
		filters.is_active = 1;
		return this.inventoryMasterWrapperInventoryItemService.getInventoryItemListAutocomplete(filters);
	};

	public itemInfoSelectedChanges(data: any) {}

	public expireCountSelectedChanges(data: any) {
		const expireDateSplitedArr = data?.value.split(" ");
		const duration = Number(expireDateSplitedArr[0]);
		const durationType = expireDateSplitedArr[1].toLowerCase();
		this.expireDateString = addDuration(getCurrentDateTime("YYYY-MM-DD"), duration, durationType).format("DD-MM-YYYY");
	}

	private getEnumData() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PRE_PACK_EXPIRE_COUNT }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE })
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([prepackExpireCount, inventoryTypes]) => {
					this.expireCountOptions = prepackExpireCount;
					this.mapEnumToId(this.expireCountOptions);
					this.allInventoryTypes = inventoryTypes;
					this.inventoryTypeId = inventoryTypes.filter(
						item => (item.value as string).toLowerCase() === this.enumInventoryType.toLowerCase()
					)[0].id;
					this.enumDataLoaded = true;
					this.loadDropdownAPI();

					let defaultData:any = this.expireCountOptions.find(
						key => key.value === '1 Year'
					);
					this.prepackStickerForm.controls.expire_count.setValue(defaultData?.id);
					this.expireCountSelectedChanges(defaultData);
					this.prepackStickerForm.updateValueAndValidity();

				},
				error: err => {
					console.error("Failed to load enum data", err);
				}
			});
	}

	private mapEnumToId(expireCountOptions: any[]): void {
		expireCountOptions.forEach((type, index) => {
			const stringValue = String(type.value);
			const enumKey = Object.keys(ExpireCountTypeEnum).find(
				key => ExpireCountTypeEnum[key as keyof typeof ExpireCountTypeEnum] === stringValue
			);

			if (enumKey) this.enumTypeIds[ExpireCountTypeEnum[enumKey as keyof typeof ExpireCountTypeEnum]] = type.id;
		});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "row_index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "inventoryStockBalance"),
				valueFieldPath: ["qty"],
				fieldId: "qty"
			},
			{
				columnLabel: this.translocoService.selectTranslate("number_of_pack", {}, "inventoryStockBalance"),
				valueFieldPath: ["no_of_pack"],
				fieldId: "no_of_pack"
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public createItemQty(itemQtylist: { qty: any; no_of_pack: any }): FormGroup {
		return this.fb.group({
			qty: [itemQtylist.qty, Validators.required],
			no_of_pack: [itemQtylist.no_of_pack, Validators.required]
		});
	}

	public addRow() {
		this.form.markAllAsTouched();
		let formData = this.createItemQty({ qty: null, no_of_pack: null });
		this.rowsData.push(formData);
		this.rowsData.updateValueAndValidity();
	}

	public removeRow(index: number) {
		this.rowsData.removeAt(index);
	}

	public onSubmit() {
		this.prepackStickerForm.markAllAsTouched();
		this.form.markAllAsTouched();
		this.rowsData.markAllAsTouched();
		this.rowsData.updateValueAndValidity();

		if (this.prepackStickerForm.invalid || this.form.invalid || this.rowsData.invalid) {
			this.utilityService.scrollToError();
			this.cdr.detectChanges();
			return;
		}

		this.prepackStickerForm?.controls?.lang_code?.patchValue(this.selectedLangCode.toUpperCase());
		this.prepackStickerForm?.controls?.items?.patchValue(this.formValues);
		this.prepackStickerForm.updateValueAndValidity();
		const formValues = this.prepackStickerForm.getRawValue();

		let payload = InventoryStockBalancePrepackStickerPayload.mapFromFormModel(formValues as any);
		payload.items = this.formValues;

		const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printPrepackStickerAPI,
				filters: payload
			}
		});
	}

	public onClose() {
		this.matDialogRef.close(false);
	}

	public printPrepackStickerAPI = (filters: InventoryStockBalancePrepackStickerPayload) => {
   	return this.inventoryStockBalanceWrapperServices.printPrepackSticker(filters);
	};
}
