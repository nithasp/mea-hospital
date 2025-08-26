import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PopoverModule } from "@ui/popover/popover.module";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IInventoryMasterVendorContactInfo } from "@shared/models/interfaces/http/IInventoryMasterVendor";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { InventoryMasterSupplierManagementVendorViewModel } from "@shared/models/view/inventory-master-supplier-management-vendor.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";

@Component({
	selector: "app-contact-info",
	standalone: true,
	imports: [
		CommonModule,
		PopoverModule,
		TranslocoModule,
		TextInfoComponent,
		TextBadgeComponent,
		IconComponent,
		ButtonComponent,
    IsEmptyPipe,
	],
	templateUrl: "./contact-info.component.html",
	styleUrls: ["./contact-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class ContactInfoComponent {
	@Input() itemIndex: number = 0;
	@Input() contactInfoData: InventoryMasterSupplierViewModel | InventoryMasterSupplierManagementVendorViewModel | any;
	public isPopoverVisible = false;

	constructor() {}

	public get formattedAddress(): string {
		return (
			[
				this.contactInfoData.company_address_line1,
				this.contactInfoData.company_address_line2,
				this.contactInfoData.sub_district_name,
				this.contactInfoData.district_name,
        this.contactInfoData.province_name,
        this.contactInfoData.country_name,
        this.contactInfoData.postal_code_name,
			]
				.filter(Boolean)
				.join(", ")
		);
	}
}
