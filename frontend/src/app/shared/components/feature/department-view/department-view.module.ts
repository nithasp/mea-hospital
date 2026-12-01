import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { MatSelectModule } from "@angular/material/select";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { DepartmentSpecialityBlockModule } from "@shared/components/feature/department-speciality-block/department-speciality-block.module";
import { DepartmentViewRoutingModule } from "@shared/components/feature/department-view/department-view-routing.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { DepartmentFormModalComponent } from "./department-form-modal/department-form-modal.component";
import { DepartmentViewComponent } from "./department-view.component";

@NgModule({
	declarations: [DepartmentViewComponent, DepartmentFormModalComponent],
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
		MatDialogModule,
		IconComponent,
		ReactiveFormsModule,
		TextInfoComponent,
		TextTitleComponent,
		IsEmptyPipe,
		InputTextComponent,
		InputTextareaComponent,
		ErrorHandlerComponent,
		GenericTableModule,
		ChipSetComponent,
		ChipStatusComponent,
		MatMenuModule,
		CardComponent,
		DepartmentViewRoutingModule,
		MatRadioModule,
		MatInputModule,
		MatSelectModule,
		InputRadioComponent,
		PageFiltersComponent,
		TableBaseComponent,
		DepartmentSpecialityBlockModule,
		BreadcrumbComponent,
		ModalComponent,
		MasterSelectComponent,
		SelectComponent,
		LoaderContentComponent
	],
	providers: [
		DepartmentWrapperService,
		DepartmentHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		HospitalWrapperService,
		ClinicWrapperService,
		HospitalHttpService,
		ClinicHttpService,
		BuildingWrapperService,
		BuildingHttpService
	]
})
export class DepartmentViewModule {}
