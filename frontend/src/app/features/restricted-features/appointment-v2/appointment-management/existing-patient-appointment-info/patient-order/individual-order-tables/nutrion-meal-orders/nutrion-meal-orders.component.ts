import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatChipset } from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PatientOrderNutritionForm, PatientOrderNutritionFormGroup } from "@shared/models/forms/patient-order-nutrition.form";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { ICorpNutritionItem } from "@shared/models/interfaces/http/ICorpNutritionItem";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { forkJoin } from "rxjs";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
  selector: 'app-nutrion-meal-orders',
  templateUrl: './nutrion-meal-orders.component.html',
  styleUrls: ['./nutrion-meal-orders.component.scss']
})
export class NutrionMealOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() nutrionForm: FormGroup<PatientOrderNutritionForm>;
  @Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;
  @Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderNutritionFormGroup>>>();

  isEdit: boolean = false;

  @Input() mode: "add" | "edit" = "add";
  @Output() deleteCatalogClicked = new EventEmitter<number | string>();
  @Output() updateClicked = new EventEmitter<FormGroup<PatientOrderNutritionFormGroup>>();

  public currentPatientVisit: VisitViewModel;
  public isLoading: boolean = false;
  public columns: any[] = [];
  public checkHistoryFlag: number;
  public notifyFlagVisible: boolean = false;
  public checkedItemName: string;
  public mealGroup: Array<AutoCompleteOption<any>>;
  public mealSubGroup: Array<AutoCompleteOption<any>>;

  public patientOrderStatus = PatientOrderStatusEnum;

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

  constructor(
    private translocoService: TranslocoService,
    private fb: FormBuilder,
    private patientOrderWrapperService: PatientOrderWrapperService,
    private sharedWrapperService: SharedWrapperService,
    private opdRequestStateService: OPDRequestStateService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.getEnumData();
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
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
    }, TABLE_LOAD_DELAY);
  }

  get rowsData(): FormArray<FormGroup<PatientOrderNutritionFormGroup>> {
    return this.nutrionForm.controls.items;
  }

  get formValues() {
    return this.rowsData.getRawValue();
  }

  public getEnumData() {
		const mealGroup: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.MEAL_GROUP, sort_as: "asc", sort_on: "sequence" };
		const mealSubGroup: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.MEAL_SUB_GROUP, sort_as: "asc", sort_on: "sequence" };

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
      this.rowsData.at(index).patchValue({ ...SelectedValue.data })
      this.rowsData.at(index).controls.order_item_status.reset()
    } else if (SelectedValue?.data?.id) {
      this.rowsData.at(index).patchValue({
        nutrition_item: SelectedValue.data.id
      });
      this.selectionChanged(SelectedValue, index);
    }
  }


  public selectionChanged(event: AutoCompleteOption<ICorpNutritionItem> | AutoCompleteOption<ICorpNutritionItem[]>, index: number) {
    const selectedValue = event as AutoCompleteOption<ICorpNutritionItem>;
    if (selectedValue) {
      this.rowsData.at(index).patchValue({
        station_uuid: this.currentPatientVisit?.nurseStationId,
        station_name: this.currentPatientVisit?.nurseStationValue,
        department_name: this.currentPatientVisit?.deptName,
        nutrition_item_id: selectedValue.data?.item_id,
        nutrition_item_name: selectedValue.data?.item_name_english,
        nutrition_unit_name: selectedValue.data?.unit_english_obj.unit_english,
        instruction: selectedValue.data?.instruction_english,
        nutrition_item_price: selectedValue.data?.pricing?.opd_price ?? 0,
        price: 0,
        quantity: 0
      });

      this.valueUpdated(index);
      // if (this.currentPatientVisit.patientIdUlid)
        // this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value);
    } else {
      this.rowsData.at(index).reset();
    }
  }

  public nutritionListOptions = (filter: ICommonFiltersV2) => {
    return this.patientOrderWrapperService.getAutoCompleteNutrition(filter);
  };

  public addRow() {
    this.form.markAllAsTouched();
    this.rowsData.push(this.fb.group(new PatientOrderNutritionFormGroup()));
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
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("item_name", {}, "opd"),
        valueFieldPath: ["item_name"],
        fieldId: "item_name",
      },
      {
        columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
        valueFieldPath: ["instruction"],
        fieldId: "instruction",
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
        columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
        valueFieldPath: ["price"],
        fieldId: "price",
        width: "8rem"
      }
    ];

    if(this.mode == "edit"){
      this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
    }
  }

  public formatChildItem(row: string[]) {
    return formatChipset(row ?? []);
  }

  public calculateTotalPrice(index: number) {
    const rowsData = this.rowsData.at(index).controls;

    const totalQty = rowsData.quantity.value ?? 0;

    rowsData.price.setValue(
      Number(rowsData.nutrition_item_price.value) * totalQty
    );

    this.valueUpdated(index);
  }

  public valueUpdated(index: number) {
    if (this.mode === "edit") {
      this.updateClicked.emit(this.rowsData.at(index));
    }
  }
}