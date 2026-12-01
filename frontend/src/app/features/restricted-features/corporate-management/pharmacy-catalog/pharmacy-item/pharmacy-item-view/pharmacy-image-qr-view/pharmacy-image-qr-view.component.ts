import { Component, Input } from "@angular/core";
import { IBucketAttachment } from "@shared/models/interfaces/http/IBucketAttachment";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-pharmacy-image-qr-view",
	templateUrl: "./pharmacy-image-qr-view.component.html",
	styleUrls: ["./pharmacy-image-qr-view.component.scss"]
})
export class PharmacyImageQrViewComponent {
	@Input() pharmacyViewModel: CorpPharmacyItemViewModel;

	constructor(private sharedService: SharedWrapperService) {}

	public getImagesByType(type: string): IBucketAttachment[] {
		return this.pharmacyViewModel.images_obj.filter(row => row.type === type) ?? [];
	}

	public getImage(itemID: number) {
		return this.sharedService.getDocuments("application/image", `bucket/${itemID}`);
	}

	public open() {
		window.open(this.pharmacyViewModel.web_site_url, "_blank");
	}
}
