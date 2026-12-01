import { forkJoin, merge } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
  ViewChild
} from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatChipset } from "@shared/functions/utility.functions";
import {
	PatientOrderNutritionForm,
	PatientOrderNutritionFormGroup
} from "@shared/models/forms/patient-order-nutrition.form";
import { PatientOrderRadiologyForm } from "@shared/models/forms/patient-order-radiology.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpNutritionItem } from "@shared/models/interfaces/http/ICorpNutritionItem";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { getCurrentLocalDateTime } from "@shared/functions";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { ITableRowDisabler } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-nutrion-meal-orders",
	templateUrl: "./nutrion-meal-orders.component.html",
	styleUrls: ["./nutrion-meal-orders.component.scss"]
})
export class NutrionMealOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() nutrionForm: FormGroup<PatientOrderNutritionForm>;
	@Input() previousOrders: any = {};
	@Input() shouldCheckHistory: boolean = true;
  @Input() isMasterPackage: boolean = false;
  @Input() isRowSelectable: boolean = false;
	@Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderNutritionFormGroup>>>();
  @Output() totalNutritionSelfPayPrice = new EventEmitter<number>();

	isEdit: boolean = false;

	@Input() mode: "add" | "edit" = "add";
	@Input() medicalPackage: boolean=false;
	@Input() componentFrom: string = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
	@Input() orderOrigin: string | any = "";
  @Input() visitOrderType: "OPD" | "IPD"; 
  @Input() isFavoriteOrder: boolean = false;
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() rowDeleted = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderNutritionFormGroup>>();
	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;


	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;
	public mealGroup: Array<AutoCompleteOption<any>>;
	public mealSubGroup: Array<AutoCompleteOption<any>>;

	public patientOrderStatus = PatientOrderStatusEnum;
  public nutrionDisabler: ITableRowDisabler = {};

	public form: FormGroup = this.fb.group({ lab_item: this.fb.array([]) });
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public nutritionListFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name_english,search_keyword"
	};

	public totalItems: number = 0;

	public activeSeverityId = 1;
	private currentRoute: string;
	protected isViewOnly = false;
	public currentDate = getCurrentLocalDateTime();
	public orderTypeEnum = OrderTypeEnum;
	public shortcutEnum = ShortcutEnum;
	public examinationIds: number[];

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private cdRef: ChangeDetectorRef,
		private router: Router,
		private activatedRoute: ActivatedRoute
	) {
		super();

		this.listenVisitChanges();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.getEnumData();
		this.currentRoute = this.router.routerState.snapshot.url;
		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
      this.setDisableRow()
      if (this._individualOrderTablesComponent?.form()) {
				this._individualOrderTablesComponent
					.form()
					.doctorControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.nutrionForm.controls.items.controls) {
							formControl.controls.ipd_doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.nutrionForm.controls.items.controls) {
							formControl.controls.ipd_is_on_behalf.setValue(res);
						}
					});
			}
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray<FormGroup<PatientOrderNutritionFormGroup>> {
		return this.nutrionForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private listenVisitChanges() {
		this.currentRoute = this.router.routerState.snapshot.url;
	
    merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
      .pipe(this.pickUntil())
      .subscribe(res => {
        if (res) {
          this.currentPatientVisit = res;
        }
        if (res?.isBillPaid) this.isViewOnly = true;
      });
	}

	public getEnumData() {
		const mealGroup: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.MEAL_GROUP, sort_as: "asc", sort_on: "sequence" };
		const mealSubGroup: ICommonFiltersV2 = {
			enum_type: EnumTypesApiEnum.MEAL_SUB_GROUP,
			sort_as: "asc",
			sort_on: "sequence"
		};

		forkJoin([this.sharedWrapperService.getEnumType(mealGroup), this.sharedWrapperService.getEnumType(mealSubGroup)])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([mealGroupRes, mealSubGroupRes]) => {
					this.mealGroup = mealGroupRes ?? [];
					this.mealSubGroup = mealSubGroupRes ?? [];
				}
			});
	}

	private patchPreviousOrders(SelectedValue: any, index: number) {
		if (SelectedValue?.data?.nutrition_item) {
			this.rowsData.at(index).patchValue({ ...SelectedValue.data });
			this.rowsData.at(index).controls.order_item_status.reset();
		} else if (SelectedValue?.data?.id) {
      if(this.rowsData.at(index).controls.is_reload.value){
        this.rowsData.at(index).patchValue({
          is_reload: false
        })
        this.cdRef.detectChanges();
      }
			this.rowsData.at(index).patchValue({
				nutrition_item: SelectedValue.data.id,
        is_reload: true
			});
			this.selectionChanged(SelectedValue, index);
		}
	}

  public calculateTotalSelfPayPrice(price: number, index: number) {
    this.rowsData.at(index).controls.self_pay_price.setValue(price);
    let totalSelfPayPrice = 0;
    this.rowsData.controls.forEach((group: FormGroup) => {
      const selfPayPrice = group.get('self_pay_price')?.value || 0;
      totalSelfPayPrice += +selfPayPrice;
    });

    this.totalNutritionSelfPayPrice.emit(totalSelfPayPrice);
    
  }
  

	public selectionChanged(
		event: AutoCompleteOption<ICorpNutritionItem> | AutoCompleteOption<ICorpNutritionItem[]>,
		index: number
	) {
		const selectedValue = event as AutoCompleteOption<ICorpNutritionItem>;
		if (selectedValue) {
      if(this.isMasterPackage){
        let unitPrice = 0;
        unitPrice = selectedValue.data?.pricing?.opd_price?? 0;
        this.rowsData.at(index).patchValue({nutrition_unit_price: unitPrice});
      }else{
        this.rowsData.at(index).patchValue({
          station_uuid: this.currentPatientVisit.nurseStationId,
          station_name: this.currentPatientVisit.nurseStationValue,
          department_name: this.currentPatientVisit.deptName,
        });
      }
			this.rowsData.at(index).patchValue({				
				nutrition_item_id: selectedValue.data?.item_id,
				nutrition_item_name: selectedValue.data?.item_name_english,
				nutrition_unit_name: selectedValue.data?.unit_english_obj.unit_english,
				instruction: selectedValue.data?.instruction_english
				// price: selectedValue.data?.pricing?.opd_price ?? 0,
			});

			this.valueUpdated(index);
			// if (this.currentPatientVisit.patientIdUlid)
			// this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value);
		} else {
			let orderType = this.rowsData.at(index).controls.ipd_order_type.value;
			this.rowsData.at(index).reset();
      this.rowsData.at(index).controls.ipd_order_type.setValue(orderType);
		}
	}

	public nutritionListOptions = (filter: ICommonFiltersV2) => {
		return this.patientOrderWrapperService.getAutoCompleteNutrition(filter);
	};

	public addRow() {
		this.form.markAllAsTouched();
		this.rowsData.push(this.fb.group(new PatientOrderNutritionFormGroup()));
    if(this.componentFrom === PatientOrderTpeEnum.PATIENT_ORDER) {
      this.rowsData.at(-1).controls.ipd_start_date.removeValidators(Validators.required);
      this.rowsData.at(-1).controls.ipd_start_date.setErrors(null);
      this.rowsData.at(-1).controls.ipd_start_time.removeValidators(Validators.required);
      this.rowsData.at(-1).controls.ipd_start_time.setErrors(null);
      this.rowsData.at(-1).updateValueAndValidity();
    }
    this.rowsData.at(-1).controls.ipd_order_type.setValue(this.orderTypeList.at(0));
		this.rowsData.at(-1).controls.ipd_is_on_behalf.setValue(this.rowsData.at(-2)?.value.ipd_is_on_behalf ?? null);
		this.rowsData.at(-1).controls.ipd_doctor_uuid.setValue(this.rowsData.at(-2)?.value.ipd_doctor_uuid ?? null);
	}

	public deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.order_item_id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
			}
		} else {
			this.rowsData.removeAt(index);
		}
		this.rowDeleted.emit('deleted');
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	public ordered_by = {
		columnLabel: this.translocoService.selectTranslate("ordered_by", {}, "opd"),
		valueFieldPath: ["created_by"],
		fieldId: "ordered_by",
		width: "8rem"
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "opd"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
        hide:this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("meal_group", {}, "opd"),
				valueFieldPath: ["meal_group"],
				fieldId: "meal_group",
				width: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("meal_sub_group", {}, "opd"),
				valueFieldPath: ["meal_sub_group"],
				fieldId: "meal_sub_group",
				width: "12rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["quantity"],
				fieldId: "quantity",
				width: "8rem"
			},
      {
				columnLabel: this.translocoService.selectTranslate("unit_price", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
        hide:!this.isMasterPackage,
        width: "10rem",
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "10rem",
			}
		];

    if(this.isFavoriteOrder){
      this.columns = this.columns.filter(column => column.fieldId !== "price");
    }

		if (this.mode == "edit") {
			this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
		}

		if (this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET) {
			this.columns.splice(4, 0, {
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "opd"),
				valueFieldPath: ["order_type"],
				fieldId: "order_type",
				width: "8rem"
			});
			this.columns.splice(5, 0, {
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "opd"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "5rem",
				minWidth: "5rem"
			});
			this.columns.splice(6, 0, {
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "8rem"
			});
		}
	}

	public formatChildItem(row: string[]) {
		return formatChipset(row ?? []);
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}

  setNutritionPrice(price: number , index: number){
    if(this.visitOrderType == "OPD"){
      this.rowsData.at(index).controls.item_opd_price.setValue(price);
      this.cdRef.detectChanges();
    }else{
      this.rowsData.at(index).controls.item_ipd_price.setValue(price);
    }
  }

	public isEditMode(row: FormGroup<PatientOrderRadiologyForm>) {
		return (
			!this.isViewOnly &&
			(this.mode === "add" ||
				row.controls.order_item_status.value === this.patientOrderStatus.PENDING ||
				!row.controls.order_item_status.value) &&
        (row.controls.billing_status.value === BillingStatusEnum.PENDING || !row.controls.billing_status.value)

		);
	}

	public changeOrderType(selectedId: any, index: number) {
    	let orderType = this.orderTypeList.find(row => row.id === selectedId);
		this.rowsData.at(index).patchValue({ ipd_order_type: orderType });
		this.valueUpdated(index);
	}

	getOrderTypeValue(data:any){
		return this.orderTypeList.find(row => row.id === data?.value?.id)?.value as string;
	}

	// public getActiveOrderType(typeId: number): IChipSet {
	// 	return this.orderTypeList.find(row => row.id === typeId) ?? this.orderTypeList[0];
	// }
  setDisableRow() {
    this.nutrionDisabler = {
      disabled: (rowData: any) => {
        return rowData.controls.order_item_status.value === this.patientOrderStatus.CANCELLED;
      }
    };
  }
}
