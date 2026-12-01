import { ImageCropperModule } from "ngx-image-cropper";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { TranslocoModule } from "@jsverse/transloco";
import { ImgCropperComponent } from "@shared/components/wrapper/img-cropper/img-cropper.component";
import { ImgCropperModalComponent } from "@shared/components/wrapper/img-cropper/img-cropper-modal/img-cropper-modal.component";
import { FileDragDropDirective } from "@shared/directives/file-drag-drop.directive";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

@NgModule({
	declarations: [ImgCropperComponent, ImgCropperModalComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		FileDragDropDirective,
		MatDialogModule,
		ImageCropperModule,
		IconComponent,
		ButtonComponent,
		MatIconModule
	],
	exports: [ImgCropperComponent, ImgCropperModalComponent]
})
export class ImgCropperModule {}
