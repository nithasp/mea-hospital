import { Component, Input } from "@angular/core";
import { IBucketAttachment } from "@shared/models/interfaces/http/IBucketAttachment";
import { CorpSupplyItemViewModel } from "@shared/models/view/corp-supply-item.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-supply-image-qr-view",
	templateUrl: "./supply-image-qr-view.component.html",
	styleUrls: ["./supply-image-qr-view.component.scss"]
})
export class SupplyImageQrViewComponent {
	@Input() supplyViewModel: CorpSupplyItemViewModel;

	constructor(private sharedService: SharedWrapperService) {}

	public getImagesByType(type: string): IBucketAttachment[] {
		return this.supplyViewModel.images_obj.filter(row => row.type === type) ?? [];
	}

	public getImage(itemID: number) {
		return this.sharedService.getDocuments("application/image", `bucket/${itemID}`);
	}
}
