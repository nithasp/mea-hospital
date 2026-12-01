import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { HolidayRoutingModule } from "./holiday-routing.module";
import { HolidayComponent } from "./holiday.component";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { SharedScheduleMasterModule } from "../../appointment/shared/shared-schedule-master.module";
import { HolidayListComponent } from "./holiday-list/holiday-list.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { GeneralAdminHttpService } from "@shared/services/local-services/http/general-admin-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { AddHolidayComponent } from "./add-holiday/add-holiday.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InactiveHolidayDialogComponent } from "./inactive-holiday-dialog/inactive-holiday-dialog.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";

@NgModule({
	declarations: [HolidayComponent, HolidayListComponent, AddHolidayComponent, InactiveHolidayDialogComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		HolidayRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		SharedScheduleMasterModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		GenericTableModule,
		ErrorHandlerComponent,
		PageFiltersCompactComponent,
		DialogComponent,
		InputTextComponent,
		InputDateComponent,
		InputSlideToggleComponent,
		SelectComponent,
		InputTextareaComponent,
		ChipSetComponent,
		IsEmptyPipe,
		CommonDatePipe
	],
	providers: [GeneralAdminWrapperService, GeneralAdminHttpService, CompanyWrapperService, CompanyHttpService]
})
export class HolidayModule {}
