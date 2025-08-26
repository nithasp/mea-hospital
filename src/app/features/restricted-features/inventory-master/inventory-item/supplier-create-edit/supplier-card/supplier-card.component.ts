import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { openFileInNewTab } from "@shared/functions";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-supplier-card",
	templateUrl: "./supplier-card.component.html",
	styleUrls: ["./supplier-card.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class SupplierCardComponent extends BaseComponent {
	@Input() supplierData!: any;
	@Output() editReq = new EventEmitter<number>();
	protected readonly UploadDocumentEnum = UploadDocumentEnum;

	constructor(private sharedWrapperService: SharedWrapperService) {
		super();
	}

	editSupplier(supplierData: any): void {
		this.editReq.emit(supplierData.id);
	}

	protected openFile(bucketId: number) {
		this.sharedWrapperService
			.getDocuments("application/image", `bucket/${bucketId}`)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					openFileInNewTab(res);
				}
			});
	}
}
