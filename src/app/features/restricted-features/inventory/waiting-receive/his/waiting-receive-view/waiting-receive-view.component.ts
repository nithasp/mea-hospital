import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { InventoryWaitingReceiveDispatchItemViewModel, InventoryWaitingReceiveItemViewModel } from "@shared/models/view/inventory-waiting-receive.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { finalize, of } from "rxjs";
import { formatLocalDateTime } from "@shared/functions";
import { WatingReceiveFullfillmentStatusEnum } from "@shared/enums/inventory.enum";
import { InventoryWaitingReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-waiting-receive.wrapper.service";

@Component({
  selector: 'app-waiting-receive-view',
  templateUrl: './waiting-receive-view.component.html',
  styleUrl: './waiting-receive-view.component.scss'
})
export class WaitingReceiveViewComponent extends BaseComponent implements OnInit, AfterViewInit  {
  @ViewChild("id") idTemplate!: TemplateRef<any>;
  
  public isLoading: boolean = false;
	//public viewDetils: InventoryWaitingReceiveItemViewModel = new InventoryWaitingReceiveItemViewModel();
  public viewDetils:any;
	public receiveColumns: any[] = [];
  public receivedColumns: any[] = [];
  public receiveItemList: InventoryWaitingReceiveDispatchItemViewModel[] = [];
  public receivedItemDetails:any;
  public statusEnum = StatusEnum;
  public wrDetailsStatus: string = 'complete';
  public isFromCompletedTab = false;
  public wrItemId:number;
  public dispatchDate?:string;
  public watingReceiveFullfillmentStatusEnum = WatingReceiveFullfillmentStatusEnum;
  public WrItemPendingStatus:boolean = false;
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
    this.isFromCompletedTab = this.activatedRoute.snapshot.params["wrItemId"] == 54;
    this.wrItemId = this.activatedRoute.snapshot.params["wrItemId"];
    this.getManualdispatchById();
	}

  private getManualdispatchById() {
		this.
    inventoryWaitingReceiveWrapperServices.getInventorManualDispatchByid(this.wrItemId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.viewDetils = res;
          this.dispatchDate =this.viewDetils?.created_at ? formatLocalDateTime( this.viewDetils?.created_at, "DD-MM-YYYY, hh:mm a" ) : "";
          this.WrItemPendingStatus = (this.viewDetils?.status?.name === this.watingReceiveFullfillmentStatusEnum?.PENDING);
          this.receiveItemList = this.viewDetils?.stock_manual_dispatch_items ?? [];	
          this.receivedItemDetails = this.viewDetils;              
        }
      });      
    }

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}`]);
	}

	private setTableConfig() {
		this.receiveColumns = [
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
				valueFieldPath: ["batch",0,"batch_info", "batch_no"],
				fieldId: "batch_no2",
				width: "130px",
				minWidth: "130px",       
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
				minWidth: "130px",
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["unit_du"],
				fieldId: "unit_du",
				width: "130px",
				minWidth: "130px",
        formatter(rowData: any, colDef: any) {					
					return rowData?.unit_price ? rowData?.unit_price.toFixed(2) : '0.00';     
				}
			}				
		];    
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
