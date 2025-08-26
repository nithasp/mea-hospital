import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { FloorHttpService } from "@shared/services/local-services/http/floor-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { BuildingFormComponent } from "./building-form/building-form.component";
import { BuildingFormModalComponent } from "./building-form-modal/building-form-modal.component";
import { FloorFormComponent } from "./floor-form/floor-form.component";
import { FloorFormModalComponent } from "./floor-form-modal/floor-form-modal.component";
import { BuildingViewComponent } from "./building-view.component";

@NgModule({
	declarations: [
		BuildingViewComponent,
		BuildingFormModalComponent,
		BuildingFormComponent,
		FloorFormComponent,
		FloorFormModalComponent
	],
	imports: [
		CommonModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		SubHeaderComponent,
		TabLinksModule,
		MatRippleModule,
		RouterLink,
		RouterLinkActive,
		ButtonComponent,
		PageModule,
		CardComponent,
		ErrorHandlerComponent,
		GenericTableModule,
		IconComponent,
		MatDialogModule,
		ReactiveFormsModule,
		TextInfoComponent,
		TextTitleComponent,
		InputTextComponent,
		InputTextareaComponent,
		TableBaseComponent,
		IsEmptyPipe,
		MatMenuModule,
		PageFiltersComponent,
		ProgressStatusWrapperComponent,
		BreadcrumbComponent,
		ModalComponent,
		MatTooltipModule,
		FormActionWrapperComponent,
		LoaderContentComponent
	],
	providers: [
		BuildingWrapperService,
		BuildingHttpService,
		FloorWrapperService,
		FloorHttpService,
		ClinicWrapperService,
		ClinicHttpService,
		HospitalWrapperService,
		HospitalHttpService
	]
})
export class BuildingViewModule {}
