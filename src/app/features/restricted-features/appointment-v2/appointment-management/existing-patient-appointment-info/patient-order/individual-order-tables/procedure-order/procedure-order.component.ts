import { EMPTY, finalize, switchMap } from "rxjs";

import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatDate, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import {
	PatientOrderProcedureForm,
	PatientOrderProcedureOrderForm
} from "@shared/models/forms/patient-order-procedure.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { ICorpServiceItem } from "@shared/models/interfaces/http/ICorpServiceItem";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-procedure-order",
	templateUrl: "./procedure-order.component.html",
	styleUrls: ["./procedure-order.component.scss"]
})
export class ProcedureOrderComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() procedureForm: FormGroup<PatientOrderProcedureOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() masterTypes: IPageableData<IMasterData>;
	@Input() staffTypes: IMasterData | undefined;
	@Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderProcedureForm>>();

	public currentPatientVisit: VisitViewModel;
	public columns: any[] = [];
	public isLoading: boolean = false;
	public currentDateTime = new Date();
	public currentTime = this.currentDateTime.getHours();
	public patientOrderStatus = PatientOrderStatusEnum;
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;

	public procedureItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword",
		is_active: 1,
		is_dental: 0
	};

	private companyDetails?: CompanyViewModel;
	public isInstructionPopoverOpen: boolean = false;
  public fetchingCheckAlerts: boolean[] = [];

	constructor(
		private translocoService: TranslocoService,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private fb: FormBuilder,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private matDialog: MatDialog,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}
	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public groupByProcedure(value: AutoCompleteOption<any>): string | null {
		const modalityName = value?.data.is_procedure;
		return modalityName ? "Procedure" : "Services";
	}

	public selectProcedureGroupBy: string | ((value: any) => any) = this.groupByProcedure;

	ngOnInit() {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();

		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(response => {
					this.companyDetails = response;
					return EMPTY;
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {},
				error: err => {}
			});
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
		}
	}

	private patchPreviousOrders(selectedValue: any, index: number) {
    if(selectedValue?.data?.procedure_id){
      this.rowsData.at(index).patchValue({...selectedValue.data})
      this.rowsData.at(index).controls.order_item_status.reset()
    }
    else if(selectedValue?.data?.id) {
      this.rowsData.at(index).patchValue({
        procedure_id: selectedValue.data.id
      });

      selectedValue.id = selectedValue.data.id;
      selectedValue.value = selectedValue.data.item_name_english;

      this.selectionChanged(selectedValue, index);
    }
	}

	get rowsData(): FormArray<FormGroup<PatientOrderProcedureForm>> {
		return this.procedureForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public selectionChanged(event: AutoCompleteOption<ICorpServiceItem> | AutoCompleteOption<ICorpServiceItem>[], index: number) {
    const selectedValue = event as AutoCompleteOption<ICorpServiceItem>;

		if (selectedValue) {
			this.rowsData.at(index).patchValue({
				item_name_english: selectedValue.data.item_name_english,
				procedure_item_id: selectedValue.data.item_id,
				instruction: selectedValue.data.instruction_english,
				instruction_local: selectedValue.data.instruction_local,
				unit_id: selectedValue.data?.unit_english,
				unit_name: selectedValue.data.unit_english_obj?.unit_english,
				is_procedure: selectedValue.data?.is_procedure,
				is_dental: selectedValue.data?.is_dental,
				price: selectedValue.data.pricing?.opd_price ?? 0,
				procedure_item_price: selectedValue.data.pricing?.opd_price ?? 0,
				start_date: formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY")
			});
			if (!selectedValue.data?.is_procedure) {
				this.rowsData.at(index).patchValue({
					unit_id: null,
					unit_name: null,
					staff_name: null,
					staff_uuid: null,
					start_time: "00:00",
					duration: "00:00",
					item_status: null
				});
			}
			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}

			this.valueUpdated(index);

			this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value as string);
		} else {
			this.rowsData.at(index).reset();
		}
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}

  public calculatePrice(index: number) {
    const qty = this.rowsData.at(index).controls.item_quantity.value ?? 0;
    const itemPrice = this.rowsData.at(index).controls.procedure_item_price.value ?? 0;

    this.rowsData.at(index).controls.price.setValue(qty * itemPrice);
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
				columnLabel: this.translocoService.selectTranslate("procedures_services", {}, "opd"),
				valueFieldPath: ["procedure_id"],
				fieldId: "procedure_id",
				width: "15rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("assigned_to", {}, "opd"),
				valueFieldPath: ["assigned_id"],
				fieldId: "assigned_id",
				width: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				width: "30rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_unit", {}, "opd"),
				valueFieldPath: ["unit_id"],
				fieldId: "unit_id",
				width: "7rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity"],
				fieldId: "severity",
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

	public procedureItemApi = (filters: ICommonFiltersV2 | any) => {
		const updatedFilters = {
			...this.procedureItemFilter
		};

		updatedFilters.page_no = filters.page_no;
		updatedFilters.selected_id = filters.selected_id;
		updatedFilters.search_text = filters.search_text;

		return this.patientOrderWrapperService.getAuoCompleteProcedure(filters);
	};
	public addRow() {
		this.rowsData.markAllAsTouched();

		this.rowsData.push(this.fb.group(new PatientOrderProcedureForm()));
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

	public changeSeverity(selectedId: any, index: number) {
		this.rowsData.at(index).patchValue({ severity_id: selectedId });
		if (this.mode === "edit") {
			this.valueUpdated(index);
		}
	}

	public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

	getNurses = (pageConfig: ICommonFilters, search: string) => {
		if (search.length) {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		} else {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: "" };
		}

		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}

		pageConfig.q.filters.medicalPartyType = this.staffTypes?.idInt as number;
		pageConfig.q.filters.orgStaffType = this.masterTypes.items?.find(
			(item: any) => item.label === OrganizationStaffTypeEnum.MEDICAL
		)?.idInt as number;

    if(pageConfig.q?.selectedIdOnTop && typeof pageConfig.q?.selectedIdOnTop === "string") {
      pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
    }

		return this.staffWrapperService.getAllStaffAutoComplete(this.companyDetails?.idUlid as string, pageConfig);
	};

	onSelectNurse(selectedValue: any, index: number) {
		if (selectedValue.data) {
			this.rowsData.at(index).patchValue({
				staff_uuid: selectedValue.data.idUlid,
				staff_name: selectedValue.data.fullName
			});
			this.valueUpdated(index);
		}
	}

	private patientOrderCheckHistory(itemIndex: number, itemId: number, itemName: string) {
    if(!this.shouldCheckHistory) {
      return;
    }

    this.fetchingCheckAlerts[itemIndex] = true;
		this.patientOrderWrapperService
			.checkPatientOrderHistory(itemId, this.currentPatientVisit.patientIdUlid, "service")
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
            if(this.formValues.find((row, index) => row.procedure_id === itemId && index != itemIndex)) {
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
		this.matDialog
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

	public isEditable(rowIndex: number): boolean {
		const rowValue = this.rowsData.at(rowIndex).getRawValue();

		const status =
			rowValue?.order_item_id && !rowValue.order_item_status
				? this.patientOrderStatus.PENDING
				: rowValue.order_item_status;


    if(rowValue?.is_dental) return false;

		if (rowValue?.order_item_id) {
			return !!rowValue.is_dental || status === this.patientOrderStatus.PENDING;
		} else if (!status || status === this.patientOrderStatus.PENDING) {
			return true;
		} else {
			return !!rowValue.is_dental;
		}
	}
}
