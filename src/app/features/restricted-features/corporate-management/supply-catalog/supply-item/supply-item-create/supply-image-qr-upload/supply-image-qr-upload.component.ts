import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { CorpSupplyItemForm } from "@shared/models/forms/corp-supply-item.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";

@Component({
	selector: "app-supply-image-qr-upload",
	templateUrl: "./supply-image-qr-upload.component.html",
	styleUrls: ["./supply-image-qr-upload.component.scss"]
})
export class SupplyImageQrUploadComponent extends BaseComponent implements OnInit {
	@Input() baseInfoFormControl: FormGroup<CorpSupplyItemForm> | FormGroup<CorpSupplyItemForm>;
	@Input() isDuplicateCreate: boolean;

	public supplyItemId: string | number;
	public uploadDocumentEnum = UploadImageEnum;
	public showQRFileUploads = true;

	constructor(private activateRoute: ActivatedRoute) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.supplyItemId = params.id;
		});
	}

	get isEdit() {
		return this.supplyItemId ? true : false;
	}

	public orFileUploading() {
		if (this.baseInfoFormControl.controls.qr_file.value.length > 0) {
			this.showQRFileUploads = false;
		} else {
			this.showQRFileUploads = true;
		}
	}

	public fileDeleting() {
		if (this.baseInfoFormControl.controls.qr_file.value.length > 0) {
			this.showQRFileUploads = false;
		} else {
			this.showQRFileUploads = true;
		}
	}
}
