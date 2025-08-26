import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH, PAGE_SIZE_SM, TABLE_LOAD_DELAY, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { WatingReceiveFullfillmentStatusEnum } from "@shared/enums/inventory.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryWaitingReceiveDispatchItemViewModel, InventoryWaitingReceiveItemViewModel } from "@shared/models/view/inventory-waiting-receive.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { InventoryWaitingReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-waiting-receive.wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, of } from "rxjs";

@Component({
	selector: "app-waiting-receive-receive",
	templateUrl: "./waiting-receive-receive.component.html",
	styleUrl: "./waiting-receive-receive.component.scss"
})
export class WaitingReceiveReceiveComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("action") actionTemplate!: TemplateRef<any>;

	public isLoading: boolean = false;
	public isReceiveMode: boolean = false;
	public isRejectMode: boolean = false;
	public waitingReceiveItemDetails: InventoryWaitingReceiveItemViewModel = new InventoryWaitingReceiveItemViewModel();
	public receivedItemColumns: any[] = [];
	public receivedItemConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
	public receivedTotalItems: number = 0;
	public receivingItemColumns: any[] = [];
	public receivingItemConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
	public receivingTotalItems: number = 0;
	public statusEnum = StatusEnum;
	public rowSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowSelected: Array<InventoryWaitingReceiveItemViewModel> = [];
	public rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public receivedNoteControl: FormControl = new FormControl();
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public hasRowSelected: boolean = true;
  public receivedCount: number = 0;
  public receivedItemList: InventoryWaitingReceiveDispatchItemViewModel[] = [];
  public receivingItemList: any[] = [];
  public WrItemPendingStatus:boolean = false;
  public receivedItemDetails:any;    
	public wrDetailsStatus: string = "complete";
  public viewDetils:any;
  public wrItemId:number;
  public rejectReasonControl = new FormControl("", Validators.required);
  public watingReceiveFullfillmentStatusEnum = WatingReceiveFullfillmentStatusEnum;
  public receivedAllItems = [];
  public receivedLoading:boolean = false;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private headerStockStateService: InventoryHeaderStockStateService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    private inventoryManualWrapperServices: InventoryManualWrapperServices,
    private inventoryWaitingReceiveWrapperServices: InventoryWaitingReceiveWrapperServices,
	) {
		super();
	}
 
	ngOnInit(): void {		
    this.wrItemId = this.activatedRoute.snapshot.params["wrItemId"];
    this.getManualdispatchById();    
	}

  private getManualdispatchById() {
		this.inventoryWaitingReceiveWrapperServices
			.getInventorManualDispatchByid(this.wrItemId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.viewDetils = res;
					this.receivedItemList = this.viewDetils?.stock_manual_dispatch_items ?? [];	
          this.WrItemPendingStatus = (this.viewDetils?.status?.name === this.watingReceiveFullfillmentStatusEnum?.PENDING);
          this.receivedItemDetails = this.viewDetils;          
          this.receivedTotalItems =this.viewDetils?.stock_manual_dispatch_items.filter((item:any)=> item.is_received === 1).length;	             
        }
      });      
    }

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setReceivedItemTableConfig();
			this.setReceivingItemTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get receivedPageNumber(): number {
		return (this.receivedItemConfig.page_no as number) || 1;
	}

	get receivingPageNumber(): number {
		return (this.receivingItemConfig.page_no as number) || 1;
	}

	public receivedPageChanged(data: PageEvent) {
		this.setFilterPageV2(this.receivedItemConfig, data);
	}

	public receivingPageChanged(data: PageEvent) {
		this.setFilterPageV2(this.receivingItemConfig, data);
	}

	public rowSelectionChanged(data: any) {
		this.rowSelection.clear();
		this.rowSelection.select(...data);
    this.receivedCount = (this.isRejectMode)? 0 : this.rowSelection.selected.length;
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}`]);
	}

	private setReceivingItemTableConfig() {
		this.receivingItemColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "20px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["inventory_item_info","item_name"],
				fieldId: "item_name",
				width: "420px",
				minWidth: "420px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["inventory_type","name"],
				fieldId: "name",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["batch_info","batch_no"],
				fieldId: "batch_no",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["receive_qty"],
				fieldId: "dispatch_qty",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "130px",
				minWidth: "130px"
			}
		];
	}

	private setReceivedItemTableConfig() {
		this.receivedItemColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "20px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["inventory_item_info","item_name"],
				fieldId: "item_name",
				width: "420px",
				minWidth: "420px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["inventory_type","name"],
				fieldId: "inventory_type",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["batch",0,"batch_info","batch_no"],
				fieldId: "batch_no",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["dispense_qty"],
				fieldId: "dispatch_qty",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "130px",
				minWidth: "130px"
			}
		];
	}

	public onClickReject() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					icon: "help",
					status: "danger",
					isNoCallBack: true,
					description: this.translocoService.selectTranslate(
						"reject_receive_modal_description",
						{},
						"inventoryWaitingReceive"
					),
					cancelConfig: {
						cancelText: "Close",
						cancelColorbtn: "neutral"
					},
          confirmIcon: "cancel",
          confirmText: "Reject",
					successMsg: this.translocoService.translate("receive_success_msg", {}, "inventoryWaitingReceive"),
					title: this.translocoService.selectTranslate("reject_receive_modal_title", {}, "inventoryWaitingReceive")
				}
			})
			.afterClosed();
	}

  public onRejectwithReason(){
    this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("reject_receive_modal_title", {}, "inventoryWaitingReceive"),
					description: this.translocoService.selectTranslate(
						"reject_receive_modal_description",
						{},
						"inventoryWaitingReceive"
					),
					icon: "help",
					iconStatus: "error",
					reasonLabel: this.translocoService.selectTranslate("reason", {}, "inventoryWaitingReceive"),
					reasonControl: this.rejectReasonControl,
					deleteActionCallback: () => this.onRejectCallback(),
					successMessage: this.translocoService.translate(
						"reject_success_msg",
						{},
						"inventoryWaitingReceive"
					),
					closeBtnText: this.translocoService.translate("close", {}, "inventoryWaitingReceive"),
					cancelButtonConfig: {						
						cancelBtnText: this.translocoService.translate("reject", {}, "inventoryWaitingReceive"),
						showCancelBtnIcon: true,
						cancelBtnIcon: "cancel"
					}
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {         
          response ? this.routeToBack() : "";         
				}
			});
  }

  private onRejectCallback() {
		const payload: { id: number; reject_reason: string } = {
			id: this.wrItemId,
			reject_reason: this.rejectReasonControl.value?.toString() ?? ""
		};    
		return this.inventoryWaitingReceiveWrapperServices.updateWaitingReceiveReject(payload);
	}

	public onClickReceive() {
		if (this.rowSelection.selected.length > 0 && this.rowSelection.selected.length < this.receivedItemList.length) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: "400px",
					data: {
						icon: "info",
						iconStatus: "danger",
						isNoCallBack: true,
						cancelConfig: {
							cancelText: "Close",
							cancelColorbtn: "neutral"
						},
						confirmText: "Confirm",
						confirmColorBtn: "cyan",
						description: this.translocoService.selectTranslate(
							"partial_receive_modal_description",
							{},
							"inventoryWaitingReceive"
						),
						successMsg: this.translocoService.translate("receive_success_msg", {}, "inventoryWaitingReceive"),
						title: this.translocoService.selectTranslate("partial_receive_modal_title", {}, "inventoryWaitingReceive")
					}
				})
				.afterClosed()
        .pipe(this.pickFirstOrUntil())
        .subscribe({
          next: (response: boolean) => {
            if (response) {
              this.updateWitingReceiveReceivItems();            
            }
          }
        });
		} else {
      this.updateWitingReceiveReceivItems();
    }
	}

  public updateWitingReceiveReceivItems(){
    const selectedItems = this.rowSelection.selected;    
      this.receivedLoading = true;
      const waitingReceivedItems = selectedItems.map((item)=>{
        return {id:item?.id, is_received:1}
      })
      const payload = {
        id: this.wrItemId,
        received_note:this.receivedNoteControl.value?.toString() ?? "",
        waiting_receive_item_request: waitingReceivedItems
      }         
      this.inventoryWaitingReceiveWrapperServices
        .updateWaitingReceiveReceive(payload)
        .pipe(
          this.pickFirstOrUntil(),
          finalize(() => {
            this.receivedLoading = false;
          })
        )
        .subscribe({
          next: response => {
            const successMessage = this.translocoService.translate(
              "receive_success_msg",
              {},
              "inventoryWaitingReceive"
            );
            this.utilityService.showSnackBarCloseLabel(successMessage);
            this.routeToBack();
          },
          error: err => {
            this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
          }
      });	
  }

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory", {}, "inventoryWaitingReceive"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryWaitingReceive"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("waiting_receive", {}, "inventoryWaitingReceive"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}`
				},
				{
					label: this.translocoService.selectTranslate("waiting_receive_details", {}, "inventoryWaitingReceive"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his`
				}
			]
		});
	}

}
