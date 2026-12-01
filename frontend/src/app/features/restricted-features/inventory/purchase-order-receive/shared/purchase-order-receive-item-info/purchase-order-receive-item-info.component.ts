import { Component, Input, OnInit } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService,TranslocoModule } from "@jsverse/transloco";
import { CommonModule } from "@angular/common";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { TextTitleComponent } from '@ui/text/text-title/text-title.component';
import { InventoryPOReceiveViewModel } from '@shared/models/view/inventory-po-receive.view';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { take } from 'rxjs';
import { openFileInNewTab, formatLocalDateTime } from '@shared/functions';


@Component({
  selector: 'app-purchase-order-receive-item-info',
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
    IsEmptyPipe    
	],
  templateUrl: './purchase-order-receive-item-info.component.html',
  styleUrl: './purchase-order-receive-item-info.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseOrderReceive" }]
})
export class PurchaseOrderReceiveItemInfoComponent implements OnInit {
  @Input() viewModelData : InventoryPOReceiveViewModel;
  @Input() listingType: string;
  docUpdatedBy: string = '';
  docUpdatedtime: string = '';
  constructor(	
		private translocoService: TranslocoService,
    private sharedWrapperService: SharedWrapperService,
	) {
    
  }
  ngOnInit(): void {
    this.docUpdatedBy = this.viewModelData?.document?.updated_by_name ?? "-";
    this.docUpdatedtime = this.viewModelData?.document?.updated_at ? formatLocalDateTime(this.viewModelData?.document?.updated_at, "DD-MM-YYYY hh:mm") as string : "";
  }

  openFile(bucketId: any) {
		this.sharedWrapperService
			.getDocuments("application/image", `bucket/${bucketId}`)
			.pipe(
        take(1)
      )
			.subscribe({
				next: res => {
					openFileInNewTab(res);
				}
			});
	}

}


