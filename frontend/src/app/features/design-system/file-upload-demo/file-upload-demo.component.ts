import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { IAttachmentConfig } from "@ui/attachment-view/attachment-view.interface";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

@Component({
	selector: "app-file-upload-demo",
	standalone: true,
	templateUrl: "./file-upload-demo.component.html",
	styleUrls: ["./file-upload-demo.component.scss"],
	imports: [
		CommonModule,
		BlockInfoComponent,
		ButtonComponent,
		FileUploadComponent,
		AttachmentViewComponent,
		IsEmptyPipe,
		TextInfoComponent,
		TextTitleComponent,
		FileUploadGalleryComponent
	]
})
export class FileUploadDemoComponent implements OnInit {
	images: IAttachmentConfig[] = [
		{
			path: "https://thumbs.dreamstime.com/b/vector-illustration-avatar-dummy-logo-collection-image-icon-stock-isolated-object-set-symbol-web-137160339.jpg",
			altText: "sample 1",
			titleText: "sample 1",
			id: "1212"
		},
		{
			path: "https://thumbs.dreamstime.com/b/vector-illustration-avatar-dummy-logo-collection-image-icon-stock-isolated-object-set-symbol-web-137160339.jpg",
			altText: "sample 2",
			titleText: "sample 2",
			id: "1212"
		}
	];
	control = new FormControl<Array<IAttachment>>([]);
	document: Array<IAttachment> = [
		{
			idUlid: "01h0smsqgf5wnr3g9ff64cja5p",
			fileName: "qW1yApqqJekE5vRNrMPEOLYqiXEmIJbiaLdqChzX.jpg",
			originalFileName: "wallpaperflare.com_wallpaper (2).jpg",
			path: "http://localhost:4200/assets/images/background-login-page.jpg",
			sizeInKb: 278,
			mimeType: "image/jpeg",
			recordVersion: 1
		},
		{
			idUlid: "01h0smssbfmd10t0hpycyx6mch",
			fileName: "BbMSSnIbz4chpRkKBcDReuEZ0MdmLEeBbLotVsPt.jpg",
			originalFileName: "wallpaperflare.com_wallpaper (1).jpg",
			path: "https://thumbs.dreamstime.com/b/vector-illustration-avatar-dummy-logo-collection-image-icon-stock-isolated-object-set-symbol-web-137160339.jpg",
			sizeInKb: 95,
			mimeType: "image/jpeg",
			recordVersion: 1
		}
	] as Array<IAttachment>;

	ngOnInit() {
		this.setData();
	}

	setData() {
		this.control.patchValue(this.document);
		this.control.updateValueAndValidity();
	}
}
