import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import {
	PatientOrderRadiologyForm,
	PatientOrderRadiologyOrderForm
} from "@shared/models/forms/patient-order-radiology.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { ICorpRadiologyItem } from "@shared/models/interfaces/http/ICorpRadiologyItem";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-radiology-orders",
	templateUrl: "./radiology-orders.component.html",
	styleUrls: ["./radiology-orders.component.scss"]
})
export class RadiologyOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() radiologyForm: FormGroup<PatientOrderRadiologyOrderForm>;
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderRadiologyForm>>();

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];

	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;

	public patientOrderStatus = PatientOrderStatusEnum;

	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public radiologyItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword,modality_id",
		is_active: 1
	};

	public totalItems: number = 0;

	constructor(
		private opdWrapperService: OpdWrapperService,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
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

	private patchPreviousOrders(SelectedValue: any, index: number) {
    
    if(SelectedValue?.data?.radiology_id){
      this.rowsData.at(index).patchValue({...SelectedValue.data})
      this.rowsData.at(index).controls.order_item_status.reset()
    }
    else if(SelectedValue?.data?.id) {
      this.rowsData.at(index).patchValue({
        radiology_id: SelectedValue.data.id
      });
      this.selectionChanged(SelectedValue, index);
    }
	}

	get rowsData(): FormArray<FormGroup<PatientOrderRadiologyForm>> {
		return this.radiologyForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public selectionChanged(event: AutoCompleteOption<ICorpRadiologyItem> | AutoCompleteOption<ICorpRadiologyItem>[], index: number) {
    const selectedData = event as AutoCompleteOption<ICorpRadiologyItem>;

		if (selectedData) {
			this.rowsData.at(index).patchValue({
				modality_id: selectedData.data.modality_id,
				modality_name: selectedData.data.modality_obj?.modality_name,
				instruction: selectedData.data.instruction_english,
				instruction_local: selectedData.data.instruction_local,
        price: selectedData?.data?.pricing?.opd_price ?? 0,
				order_alert: null,
        radiology_item_name:selectedData.data.item_name_english,
        radiology_item_id:selectedData.data.item_id
			});

			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}
			this.valueUpdated(index);
			this.patientOrderCheckHistory(index, selectedData.id, selectedData.value as string);
		} else {
			this.rowsData.at(index).reset();
		}
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}

	public radiologyItemApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAuoCompleteRadiology(filters);
	};

	public changeSeverity(selectedId: any, index: number) {
		this.rowsData.at(index).patchValue({ severity_id: selectedId });

		this.valueUpdated(index);
	}

	public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

	public groupByModality(value: AutoCompleteOption<any>): string | null {
		const modalityName = value?.data.modality_obj?.modality_name || null;
		return modalityName;
	}

	public SelectModalityGroupBy: string | ((value: any) => any) = this.groupByModality;

	public addRow() {
		this.rowsData.markAllAsTouched();

		this.rowsData.push(this.fb.group(new PatientOrderRadiologyForm()));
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
				columnLabel: this.translocoService.selectTranslate("investigation_name", {}, "opd"),
				valueFieldPath: ["radiology_id"],
				fieldId: "radiology_id",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality", {}, "opd"),
				valueFieldPath: ["modality_name"],
				fieldId: "modality_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_no", {}, "opd"),
				valueFieldPath: ["order_id"],
				fieldId: "order_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity_id"],
				fieldId: "severity_id",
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
		this.patientOrderWrapperService
			.checkPatientOrderHistory(itemId, this.currentPatientVisit.patientIdUlid)
			.pipe(this.pickFirstOrUntil())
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
}
