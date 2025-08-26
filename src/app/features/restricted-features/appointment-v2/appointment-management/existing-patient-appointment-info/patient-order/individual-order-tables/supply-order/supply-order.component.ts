import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { PatientOrderSupplyForm, PatientOrderSupplyOrderForm } from "@shared/models/forms/patient-order-supply.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { MatDialog } from "@angular/material/dialog";
import { finalize } from "rxjs";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-supply-order",
	templateUrl: "./supply-order.component.html",
	styleUrls: ["./supply-order.component.scss"]
})
export class SupplyOrderComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() supplyForm: FormGroup<PatientOrderSupplyOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: number[] = [];
  @Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  @Input() shouldCheckHistory: boolean = true;

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderSupplyForm>>();

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public patientOrderStatus = PatientOrderStatusEnum;
	public isEdit: boolean = false;

	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;

	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public itemNameFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword",
		is_active: 1
	};

	public supplyTypeOption: AutoCompleteOption<any>[] = [];
  public fetchingCheckAlerts: boolean[] = [];

	constructor(
    private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private supplyService: CorpSupplyItemWrapperService,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}

	ngOnInit(): void {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();

		this.getSupplyType();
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

	private patchPreviousOrders(selectedValue: any, index: number) {
    if(selectedValue?.data?.supply_master){
      this.rowsData.at(index).patchValue({...selectedValue.data})
      this.rowsData.at(index).controls.order_item_status.reset()
    }else if(selectedValue?.data?.id) {
      this.rowsData.at(index).patchValue({
        supply_master: selectedValue.data.id
      });
      selectedValue.id = selectedValue.data.id;
      selectedValue.value = selectedValue.data.item_name_english;
      this.selectionChanged(selectedValue, index);
    }
	}

	public selectionChanged(selectedData: any, index: number) {
		if (selectedData) {
			this.rowsData.at(index).patchValue({
				supply_type: selectedData.data?.supply_type,
				instruction: selectedData.data?.instruction,
				instruction_local: selectedData.data?.instruction_local,
				supply_item_name: selectedData.data?.item_name_english,
				supply_item_id: selectedData.data?.item_id,
				supply_type_name: selectedData.data?.supply_type_obj?.supply_type,
				supply_quantity: selectedData.data?.default_quantity,
				maximum_quantity: selectedData.data?.maximum_quantity,
				supply_quantity_name: selectedData.data?.dispensing_unit_english_obj?.unit_english,
				unit_id: selectedData.data?.dispensing_unit_english_obj?.id,
        price: selectedData.data?.pricing?.opd_price ?? 0,
        supply_item_price: selectedData.data?.pricing?.opd_price ?? 0,
				order_alert: null
			});

			this.valueUpdated(index);

			this.patientOrderCheckHistory(index, selectedData.id, selectedData.value);
		} else {
			this.rowsData.at(index).reset();
		}
	}

	get rowsData(): FormArray<FormGroup<PatientOrderSupplyForm>> {
		return this.supplyForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addRow() {
		this.rowsData.markAllAsTouched();
		this.rowsData.push(this.fb.group(new PatientOrderSupplyForm()));
	}

	public deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.order_item_id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
        this.fetchingCheckAlerts.splice(index, 1);
			}
		} else {
			this.rowsData.removeAt(index);
      this.fetchingCheckAlerts.splice(index, 1);
		}
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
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
				valueFieldPath: ["supply_master"],
				fieldId: "supply_master",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("supply_type", {}, "opd"),
				valueFieldPath: ["supply_type"],
				fieldId: "supply_type"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["supply_quantity"],
				fieldId: "supply_quantity",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("outlet", {}, "opd"),
				valueFieldPath: ["outlet"],
				fieldId: "outlet",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price"
			}
		];

    if(this.mode == "edit"){
      this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
    }
	}

	private patientOrderCheckHistory(itemIndex: number, itemId: number, itemName: string) {
    if(!this.shouldCheckHistory) {
      return;
    }
    this.fetchingCheckAlerts[itemIndex] = true;
		this.patientOrderWrapperService
			.checkPatientOrderHistory(itemId, this.currentPatientVisit.patientIdUlid, "supply")
			.pipe(
        this.pickFirstOrUntil(),
        finalize(() => this.fetchingCheckAlerts[itemIndex] = false)
      )
			.subscribe({
				next: response => {
					if (response?.notify) {
						this.checkedItemName = itemName;
						this.checkHistoryFlag = response.notify_type;

						this.rowsData.at(itemIndex).patchValue({
							order_alert: this.checkHistoryFlag
						});

						if (this.checkHistoryFlag == 1 || this.checkHistoryFlag == -1) this.notifyFlagVisible = true;
						else this.openOrderConfirmationDialog(itemIndex);
					} else {
            if(this.formValues.find((row, index) => row.supply_master === itemId && index != itemIndex)) {
              this.checkedItemName = itemName;
              this.checkHistoryFlag = 1;

              this.rowsData.at(itemIndex).patchValue({
                order_alert: 1
              });

              this.notifyFlagVisible = true;
            }
          }
				}
			});
	}

	public openOrderConfirmationDialog(itemIndex: number) {
		const dialogRef = this.matDialog
			.open(CheckHistoryReasonRequiredWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: "radiology_order_alert"
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (res) {
					this.rowsData.at(itemIndex).patchValue({
						order_reason: res,
						order_alert: this.checkHistoryFlag
					});
				} else {
					this.rowsData.removeAt(itemIndex);
				}
			});
	}

	public itemNameApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAuoCompleteSupply(filters);
	};

	private getSupplyType() {
		this.supplyService
			.getSupplyType({})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.supplyTypeOption = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public checkMaxDispensingQty(index: number) {
		const supply_quantity = this.rowsData.at(index).controls.supply_quantity.value ?? 0;
		const maximum_quantity = this.rowsData.at(index).controls.maximum_quantity.value;

		if (maximum_quantity && supply_quantity > maximum_quantity) {
			this.notifyFlagVisible = true;
			this.checkHistoryFlag = 2;
		} else {
			this.notifyFlagVisible = false;
		}

    this.rowsData.at(index).controls.price.setValue(
      supply_quantity * (this.rowsData.at(index).controls.supply_item_price.value ?? 0)
    );
	}
}
