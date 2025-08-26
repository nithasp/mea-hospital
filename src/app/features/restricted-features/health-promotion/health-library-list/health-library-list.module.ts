import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatPaginatorModule } from "@angular/material/paginator";
import { MatRadioModule } from "@angular/material/radio";
import { MatSelectModule } from "@angular/material/select";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { BuildingViewModule } from "@shared/components/feature/building-view/building-view.module";
import { ContactPersonBlockModule } from "@shared/components/feature/contact-person-block/contact-person-block.module";
import { DepartmentViewModule } from "@shared/components/feature/department-view/department-view.module";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { ImgCropperModule } from "@shared/components/wrapper/img-cropper/img-cropper.module";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UploadImageComponent } from "@shared/components/wrapper/upload-image/upload-image.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextEditorComponent } from "@ui/controls/input-text-editor/input-text-editor.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { FilePickerComponent } from "@ui/file-picker/file-picker.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { BtnFiltersHealthComponent } from "../core/shared/btn-filters-health/btn-filters-health.component";

import { ArticleInfoComponent } from "./article-list/article-info/article-info.component";
import { ArticleInfoViewComponent } from "./article-list/article-info-view/article-info-view.component";
import { ArticleListComponent } from "./article-list/article-list.component";
import { RubricFormModalComponent } from "./quiz-test-list/quiz-test-info/modals/rubric-form-modal/rubric-form-modal.component";
import { QuizTestInfoComponent } from "./quiz-test-list/quiz-test-info/quiz-test-info.component";
import { DetailFormTabComponent } from "./quiz-test-list/quiz-test-info/tabs/detail-form-tab/detail-form-tab.component";
import { DetailFormTabViewComponent } from "./quiz-test-list/quiz-test-info/tabs/detail-form-tab-view/detail-form-tab-view.component";
import { QuizTestFormTabComponent } from "./quiz-test-list/quiz-test-info/tabs/quiz-test-form-tab/quiz-test-form-tab.component";
import { QuizTestFormTabViewComponent } from "./quiz-test-list/quiz-test-info/tabs/quiz-test-form-tab-view/quiz-test-form-tab-view.component";
import { QuizTestListComponent } from "./quiz-test-list/quiz-test-list.component";
import { VideoClipInfoComponent } from "./video-clip-list/video-clip-info/video-clip-info.component";
import { VideoClipInfoViewComponent } from "./video-clip-list/video-clip-info-view/video-clip-info-view.component";
import { VideoClipListComponent } from "./video-clip-list/video-clip-list.component";
import { HealthLibraryListComponent } from "./health-library-list.component";
import { HealthLibraryListRoutingModule } from "./health-library-list-routing.module";

@NgModule({
	declarations: [
		HealthLibraryListComponent,
		ArticleListComponent,
		VideoClipListComponent,
		QuizTestListComponent,
		ArticleInfoComponent,
		QuizTestInfoComponent,
		VideoClipInfoComponent,
		QuizTestFormTabComponent,
		DetailFormTabComponent,
		RubricFormModalComponent,
		ArticleInfoViewComponent,
		VideoClipInfoViewComponent,
		DetailFormTabViewComponent,
		QuizTestFormTabViewComponent
	],
	imports: [
		CommonModule,
		HealthLibraryListRoutingModule,
		InputCheckboxComponent,
		FileUploadComponent,
		MatIconModule,
		MatPaginatorModule,
		InputTimeComponent,

		// example from clinic
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		SubHeaderComponent,
		PageModule,
		CardComponent,
		BlockInfoComponent,
		ContactPersonBlockModule,
		AddressBlockModule,
		ButtonComponent,
		IconComponent,
		ImgCropperModule,
		TextInfoComponent,
		InputTextComponent,
		IsEmptyPipe,
		InputDateComponent,
		TabLinksModule,
		MatRippleModule,
		CommonDatePipe,
		LoaderContentComponent,
		MatDialogModule,
		ErrorHandlerComponent,
		GenericTableModule,
		PageFiltersComponent,
		BuildingViewModule,
		DepartmentViewModule,
		CommonDateTimePipe,
		BreadcrumbComponent,
		ModalComponent,
		EntityUpdatedAtInfoComponent,
		MasterSelectComponent,
		InputTelComponent,

		// example from departments
		RouterLink,
		RouterLinkActive,
		ReactiveFormsModule,
		TextTitleComponent,
		InputTextareaComponent,
		ChipSetComponent,
		ChipStatusComponent,
		MatMenuModule,
		MatRadioModule,
		MatInputModule,
		MatSelectModule,
		InputRadioComponent,
		TableBaseComponent,
		SelectComponent,
		InputDateRangeComponent,
		PopoverModule,
		DialogComponent,
		TabComponent,
		CardInnerComponent,
		AvatarComponent,
		FilePickerComponent,
		InputTextEditorComponent,
		UploadImageComponent,
		BtnFiltersHealthComponent
	]
})
export class HealthLibraryListModule {}
