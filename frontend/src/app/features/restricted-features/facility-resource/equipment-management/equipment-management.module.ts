import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { ImgCropperModule } from "@shared/components/wrapper/img-cropper/img-cropper.module";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { EquipmentDeleteDialogComponent } from "./equipment-delete-dialog/equipment-delete-dialog.component";
import { EquipmentFormComponent } from "./equipment-info/equipment-form/equipment-form.component";
import { EquipmentInfoComponent } from "./equipment-info/equipment-info.component";
import { EquipmentListComponent } from "./equipment-list.component";
import { EquipmentManagementRoutingModule } from "./equipment-management-routing.module";

@NgModule({
	declarations: [
		EquipmentListComponent,
		EquipmentFormComponent,
		EquipmentInfoComponent,
		EquipmentDeleteDialogComponent
	],
	imports: [
		CommonModule,
		EquipmentManagementRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		PageModule,
		CardComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		SubHeaderComponent,
		PageFiltersComponent,
		ErrorHandlerComponent,
		GenericTableModule,
		ChipStatusComponent,
		MatMenuModule,
		LoaderContentComponent,
		CommonDatePipe,
		IsEmptyPipe,
		TextInfoComponent,
		InputTextComponent,
		SelectComponent,
		InputDateComponent,
		InputRadioComponent,
		FileUploadComponent,
		ImgCropperModule,
		TableBaseComponent,
		BlockEmptyComponent,
		ProgressStatusWrapperComponent,
		FormActionWrapperComponent,
		FormsModule,
		InputTextareaComponent,
		ReactiveFormsModule,
		AttachmentViewComponent,
		PopoverModule,
		CardInnerComponent,
		InputTelComponent,
		MasterSelectComponent,
		TextTitleComponent,
		DialogComponent,
		MatDialogModule
	],
	providers: [CompanyWrapperService, CompanyHttpService]
})
export class EquipmentManagementModule {}
