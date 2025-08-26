/* eslint-disable prettier/prettier */
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { AlertFlagCmsComponent } from "./alert-flag-cms/alert-flag-cms.component";
import { BtnsFiltersComponent } from "./btns-filters/btns-filters.component";
import { BtnsPrimaryDefualtComponent } from "./btns-primary-defualt/btns-primary-defualt.component";
import { InputPhonegroupCmsComponent } from "./input-phonegroup-cms/input-phonegroup-cms.component";
import { InputSelectCmsComponent } from "./input-select-cms/input-select-cms.component";
import { InputTextCmsComponent } from "./input-text-cms/input-text-cms.component";
import { PopupDialogComponent } from "./popup-dialog/popup-dialog.component";
import { PopupNormalDiglogComponent } from "./popup-normal-diglog/popup-normal-diglog.component";
import { TextEditorCmsComponent } from "./text-editor-cms/text-editor-cms.component";
import { UploadFileCmsComponent } from "./upload-file-cms/upload-file-cms.component";
import { UploadImageComponent } from "./upload-image/upload-image.component";

@NgModule({
	declarations: [
		InputTextCmsComponent,
		InputSelectCmsComponent,
		UploadFileCmsComponent,
		TextEditorCmsComponent,
		BtnsFiltersComponent,
		BtnsPrimaryDefualtComponent,
		AlertFlagCmsComponent,
		InputPhonegroupCmsComponent,
		UploadImageComponent,
		PopupDialogComponent,
		PopupNormalDiglogComponent
	],
	exports: [
		FormsModule,
		ReactiveFormsModule,
		InputTextCmsComponent,
		InputSelectCmsComponent,
		UploadFileCmsComponent,
		TextEditorCmsComponent,
		MatIconModule,
		ButtonComponent,
		IconComponent,
		BtnsFiltersComponent,
		BtnsPrimaryDefualtComponent,
		AlertFlagCmsComponent,
		InputPhonegroupCmsComponent,
		UploadImageComponent,
		MatSnackBarModule,
		MatSelectModule,
		PopupDialogComponent,
		PopupNormalDiglogComponent,
		GenericTableModule
	],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		MatFormFieldModule,
		MatInputModule,
		MatSelectModule,
		MatIconModule,
		ButtonComponent,
		IconComponent,
		MatSnackBarModule,
		MatSelectModule,
		MatDialogModule,
		TranslocoModule,
		GenericTableModule
	]
})
export class SharedModule {}
