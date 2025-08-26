import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, FormArray } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY, CURRENCY_SYMBOL, DIALOG_WIDTH, DEFAULT_DIALOG_WIDTH, DIALOG_WIDTH_XL, MODAL_WIDTH, MODAL_WIDTH_SM } from '@shared/constants/utility';
import { PatientOrderStatusEnum } from '@shared/enums/patient-order-status.enum';
import { PatientOrderSupplyOrderForm, PatientOrderSupplyForm, PatientOrderSupplyFormModel } from '@shared/models/forms/patient-order-supply.form';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { Status } from '@ui/shared-resources/computed-types/status.type';
import { CheckHistoryReasonRequiredWrapperComponent } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/check-history-reason-required-wrapper/check-history-reason-required-wrapper.component';
import { PharmacyPassToComponent } from '../pharmacy-pass-to/pharmacy-pass-to.component';
import { PharmacyOrderSupplyForm, PharmacyOrderSupplyFormModel, PharmacyOrderSupplyOrderForm } from '@shared/models/forms/pharmacy-order-supply.form';
import { RevertToOpenComponent } from '../revert-to-open/revert-to-open.component';
import { CancelOrderComponent } from '../cancel-order/cancel-order.component';
import { CancelReturnComponent } from '../cancel-return/cancel-return.component';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { IPharmacyOrderSlip } from '@shared/models/interfaces/http/IPharmacyOrderSlip';
import { PharmacySlipComponent } from '../pharmacy-slip/pharmacy-slip.component';
import { OPDPharmacyCategoryEnum, OPDPharmacyStatusEnum } from '@shared/enums/phamracy-opd.enum';
import { PrintStickerComponent } from '../print-sticker/print-sticker.component';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { ITableRowDisabler } from '@ui/tables/generic-table/model/generic-table.model';

@Component({
  selector: 'app-pharmacy-supply-order',
  templateUrl: './pharmacy-supply-order.component.html',
  styleUrls: ['./pharmacy-supply-order.component.scss']
})
export class PharmacySupplyOrderComponent extends BaseComponent implements OnInit, AfterViewInit {
  @Input() supplyForm:  FormGroup<PharmacyOrderSupplyOrderForm>;
  @Input() mode: "add" | "edit" = "edit";
  @Input() previousOrders: number[] = [];
  @Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  @Input() shouldCheckHistory: boolean = true;
  @Input() pharmacyItemStatus: Array<AutoCompleteOption<IEnumData>>;
  @Input() currentVisitDetails: VisitViewModel | null;


  @Output() deleteCatalogClicked: EventEmitter<number | string> = new EventEmitter<number | string>();
  @Output() updateClicked: EventEmitter<FormGroup<PharmacyOrderSupplyForm>> = new EventEmitter<FormGroup<PharmacyOrderSupplyForm>>();
  @Output() changeStatus: EventEmitter<{ status: string, row: PharmacyOrderSupplyFormModel }> = new EventEmitter<{ status: string, row: PharmacyOrderSupplyFormModel }>();
  @Output() reloadPatientOrder: EventEmitter<void>= new EventEmitter<void>();


  public currentPatientVisit: VisitViewModel;
  public isLoading: boolean = false;
  public columns: any[] = [];
  public patientOrderStatus = PatientOrderStatusEnum;
  public isEdit: boolean = false;

  public checkHistoryFlag: number;
  public notifyFlagVisible: boolean = false;
  public checkedItemName: string;
  public pharmacyOrderSlip: IPharmacyOrderSlip
  public supplyDisabler : ITableRowDisabler = {};

  public pageConfig = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE
  };

  public itemNameFilter: ICommonFiltersV2 = {
    page_no: 1,
    page_size: 15,
    search_in: "item_id,item_name_english,search_keyword",
    is_active: 1
  };

  public supplyTypeOption: AutoCompleteOption<any>[] = [];
  public fetchingCheckAlerts: boolean[] = [];
  private currentRoute: string;

  constructor(
    private translocoService: TranslocoService,
    private fb: FormBuilder,
    private utilityService: UtilityService,
    private matDialog: MatDialog,
    private router: Router,
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    private opdPharmacyStateService: OPDPharmacyStateService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.currentRoute = this.router.routerState.snapshot.url;
    if (this.mode === "add" && this.rowsData.length === 0) this.addRow();

  }



  ngAfterViewInit() {
    setTimeout(() => {
      this.setTableConfig();
      this.setDisableRow()
    }, TABLE_LOAD_DELAY);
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

    } else {
      this.rowsData.at(index).reset();
    }
  }

  get rowsData(): FormArray<FormGroup<PharmacyOrderSupplyForm>> {
    return this.supplyForm.controls.items;
  }

  get formValues() {
    return this.rowsData.getRawValue();
  }

  public addRow() {
    this.rowsData.markAllAsTouched();
    this.rowsData.push(this.fb.group(new PharmacyOrderSupplyForm()));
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

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("item_name", {}, "pharmacy"),
        valueFieldPath: ["supply_master"],
        fieldId: "supply_master",
        width: "20rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("instruction", {}, "pharmacy"),
        valueFieldPath: ["instruction"],
        fieldId: "instruction"
      },
      {
        columnLabel: this.translocoService.selectTranslate("quantity_dur", {}, "pharmacy"),
        valueFieldPath: ["supply_quantity"],
        fieldId: "supply_quantity",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("outlet", {}, "pharmacy"),
        valueFieldPath: ["outlet"],
        fieldId: "outlet",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "pharmacy"),
        valueFieldPath: ["price"],
        fieldId: "price"
      },
      
      {
        columnLabel: this.translocoService.selectTranslate("order_no", {}, "pharmacy"),
        valueFieldPath: ["order_no"],
        fieldId: "order_no",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_date_time", {}, "pharmacy"),
        valueFieldPath: ["created_at"],
        fieldId: "created_at",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_by", {}, "pharmacy"),
        valueFieldPath: ["created_by"],
        fieldId: "created_by",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("status", {}, "corpPharmacyCatalog"),
        valueFieldPath: null,
        fieldId: "action",
        width: "100px",
        pinned: "right",
        fixed: true,
        show: true,
      },
    ];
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



  public checkMaxDispensingQty(index: number) {
    const supply_quantity = this.rowsData.at(index).controls.supply_quantity.value ?? 0;
    const maximum_quantity = this.rowsData.at(index).controls.maximum_quantity.value;

    if (maximum_quantity && supply_quantity > maximum_quantity) {
      this.notifyFlagVisible = true;
      this.checkHistoryFlag = 2;
    } else {
      this.notifyFlagVisible = false;
    }

    // this.rowsData.at(index).controls.price.setValue(
    //   supply_quantity * (this.rowsData.at(index).controls.supply_item_price.value ?? 0)
    // );
  }

  public onStatusChanges(statusId: string, rowData: any) {
    const changeData = {
      status: statusId,
      row: rowData.getRawValue()
    };
    this.changeStatus.emit(changeData);
  }

  public openRevertToOpenModal(statusId: string, rowData: FormGroup<PharmacyOrderSupplyForm>){
    const revertToOpenDialog = this.matDialog.open(RevertToOpenComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: {category: OPDPharmacyCategoryEnum.SUPPLY,  statusId: statusId, rowData: rowData.getRawValue()}
    });

    revertToOpenDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res)=> {
      if(res){
        if(rowData.controls.pharmacy_item_status.value === OPDPharmacyStatusEnum.PASS_TO){
          const pharmacyItemStatus = this.pharmacyItemStatus.find(item => item.value === OPDPharmacyStatusEnum.OPEN);
          const supplyIds = [rowData.controls.order_item_id.value];
          const payload:any = {
            status: pharmacyItemStatus?.id ?? 0,
            medication_ids: [],
            supply_ids: supplyIds,
            outlet_id: this.opdPharmacyStateService.currentOutlet?.id
          }
          this.onOpdPharmacyChange(payload)
        }else {
          this.onStatusChanges(statusId,rowData)
        }
      }
    })
  }

  private onOpdPharmacyChange(payload: { status: number, medication_ids: number[], supply_ids: number[] }) {
    this.opdPharmacyWrapperService.pharmacyOrderStatusChange(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: res => {
        const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
        this.reloadPatientOrder.emit();
        this.utilityService.showSnackBarCloseLabel(successMessage);
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  public onCancelOrder(statusId: string, rowData: any){
    const revertToOpenDialog = this.matDialog.open(CancelOrderComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: {category: OPDPharmacyCategoryEnum.SUPPLY,  rowData: rowData.getRawValue(), isAll: false}
    });

    revertToOpenDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res)=> {
      if(res){
        this.onStatusChanges(statusId,rowData)
      }
    }) 
  }


  public onReturnCancel(statusId: string, rowData: any){
    const cancelReturnToOpenDialog = this.matDialog.open(CancelReturnComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: {category: OPDPharmacyCategoryEnum.SUPPLY,  rowData: rowData.getRawValue(), isAll: false}
    });

    cancelReturnToOpenDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res)=> {
      if(res){
        this.onStatusChanges(statusId,rowData)
      }
    }) 
  }


  public showAction(actionName: string, status: string): boolean {
    switch (status) {
      case OPDPharmacyStatusEnum.OPEN:
        return actionName === 'verify' || actionName === 'cancel';
      case OPDPharmacyStatusEnum.VERIFY:
        return ['prepare', 'print_sticker', 'revert_to_open', 'cancel'].includes(actionName);
      case OPDPharmacyStatusEnum.PASS_TO:
        return actionName === 'revert_to_open' || actionName === 'cancel';
      case OPDPharmacyStatusEnum.PASS_FROM:
        return actionName === 'verify' || actionName === 'cancel';
      case OPDPharmacyStatusEnum.PREPARE:
        return ['dispense', 'print_sticker', 'cancel'].includes(actionName);
      case OPDPharmacyStatusEnum.DISPENSE:
        return actionName === 'return_medicines' || actionName === 'print_sticker';
      case OPDPharmacyStatusEnum.RETURN:
        return actionName === 'cancel_return';
      default:
        return false;
    }
  }

  public getStatus(status: string): Status {
    switch (status) {
      case 'Verify':
        return 'cyan';
      case 'Pass to':
        return 'purple'
      case 'Prepare':
        return 'danger'
      case 'Dispense':
        return 'primary'
      case 'Canceled':
        return 'error'
      case 'Pass from':
        return 'purple'
      case 'Return':
        return 'purple'
      default:
        return 'none';
    }
  }

  public onPharmacyChange(data:AutoCompleteOption<IPatientOrderOutlet> , item:FormGroup<PharmacyOrderSupplyForm> , index:number ){
    const oldOutletName = item.controls.outlet_name.value
    const returnDialog = this.matDialog.open(PharmacyPassToComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: {category: 'Supply' ,outLetName:data.data.outlet_id , item: item}
    });

    returnDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res)=> {
      if (!res) {
        const oldOutletData = this.outletsList.find(outlet => outlet.value === oldOutletName);
        this.supplyForm.controls.items.at(index).controls.outlet.setValue(oldOutletData?.id)
      }else {
        this.valueUpdated(index)
      }
    })
  }

  public getShowToolTipOnStatus(status: string): boolean {
    if (status === 'Verify' || status === 'Return') {
      return true;
    }
    return false;
  }

  public getToolTipText(status: string, rowData: PharmacyOrderSupplyFormModel): string {
    if (status === 'Verify') {
      return rowData.updated_at || '';
    } else if (status === 'Canceled') {
      return rowData.cancel_reason! 
    } else if (status === 'Return') {
      return rowData.return_reason 
    }
    return '';
  }
  


  public onStatusCLicked(status: string, rowData:PharmacyOrderSupplyFormModel ){
      if(status === 'Pass to'){
        this.openSlipPickUp(rowData);
      }
  }

  public openSlipPickUp(rowData:PharmacyOrderSupplyFormModel){
    console.log(rowData.outlet)
    const returnDialog = this.matDialog.open(PharmacySlipComponent, {
      autoFocus: false,
      width: MODAL_WIDTH,
      data: {category: 'Supply' , outletId:rowData.outlet , outletsList: this.outletsList}
    });
  }

  getReturnPrice(rowData:PharmacyOrderSupplyFormModel){
      const originalPrice = rowData.price / rowData.supply_quantity;
      const returnPrice = originalPrice * rowData.return_quantity;
      return `-${returnPrice}`;
  }

  getQtyTemplate(rowData:PharmacyOrderSupplyFormModel){
    return `- ${rowData.return_quantity}`;
  }


  public printSticker(rowData:PharmacyOrderSupplyFormModel){
    const dialogRef = this.matDialog.open(PrintStickerComponent, {
      autoFocus: false,
      width: MODAL_WIDTH_SM,
      data: {supplyIds: [rowData.order_item_id]}
    })
}
setDisableRow() {
  this.supplyDisabler = {
    disabled: (rowData: any) => {
      return rowData.controls.order_item_status.value ===this.patientOrderStatus.CANCELLED;
    }
  };
}

}
