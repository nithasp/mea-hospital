import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { CompleteListComponent } from "./complete-list/complete-list.component";
import { CompletedRoutingModule } from "./completed-routing.module";
import { MatTooltipModule } from "@angular/material/tooltip";
import { AppointmentDiagnosisTemplateComponent } from "../scheduled/shared/appointment-diagnosis-template/appointment-diagnosis-template.component";
import { AppointmentHistoryLogComponent } from "../scheduled/shared/appointment-history-log/appointment-history-log.component";
import { TranslateDataPipe } from "../../../../../shared/pipes/translate-data.pipe";

@NgModule({
	// providers: [AppointmentManagementWrapperService, AppointmentManagementHttpService],
	declarations: [CompleteListComponent],
	imports: [
    CommonModule,
    MatTooltipModule,
    CompletedRoutingModule,
    PageModule,
    PatientBannerModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    SubHeaderComponent,
    TranslocoModule,
    ErrorHandlerComponent,
    CardComponent,
    TabLinksModule,
    PageFiltersComponent,
    PageFiltersCompactComponent,
    GenericTableModule,
    ButtonComponent,
    IconComponent,
    MatMenuModule,
    AvatarComponent,
    ChipSetComponent,
    NotePopoverComponent,
    ChipComponent,
    FiltersComboComponent,
    InputDateRangeComponent,
    SelectComponent,
    IsEmptyPipe,
    AppointmentHistoryLogComponent,
    AppointmentDiagnosisTemplateComponent,
    TranslateDataPipe
]
})
export class CompletedModule {}
