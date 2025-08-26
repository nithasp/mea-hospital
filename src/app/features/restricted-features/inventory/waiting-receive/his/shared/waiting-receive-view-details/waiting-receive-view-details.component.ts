import { AfterViewInit, Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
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
import { CommonModule } from "@angular/common";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InventoryPriorityEnum } from "@shared/enums/inventory.enum";

@Component({
  standalone: true,
  imports: [
		CommonModule,
		PopoverModule,
		TranslocoModule,
		TextInfoComponent,
		TextBadgeComponent,
		IconComponent,
		ButtonComponent,
    BlockInfoComponent,
    TextTitleComponent,
    IsEmptyPipe,
    ChipStatusComponent
	],
  selector: 'app-waiting-receive-view-details',
  templateUrl: './waiting-receive-view-details.component.html',
  styleUrl: './waiting-receive-view-details.scss'
})

export class WaitingReceiveViewDetailsComponent extends BaseComponent implements OnInit, AfterViewInit  {
  @Input() viewDetils : any; 
  public statusEnum = StatusEnum;
  public dispatchDate: string;
  public inventoryPriorityEnum = InventoryPriorityEnum;
  ngOnInit(): void {
    this.dispatchDate = this.viewDetils?.created_at ? formatLocalDateTime(this.viewDetils?.created_at, "DD-MM-YYYY, HH:MM" ) : "";
  }
  ngAfterViewInit(): void {
    
  }
}