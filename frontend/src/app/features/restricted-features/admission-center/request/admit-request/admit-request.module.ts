import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { PaitentAdmitRequestBannerComponent } from "@shared/components/feature/paitent-admit-request-banner/paitent-admit-request-banner.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { AddUpdateAdmitRequestDialogComponent } from "./add-update-admit-request-dialog/add-update-admit-request-dialog.component";
import { AddBookedBedComponent } from "./admit-request-detail/add-booked-bed/add-booked-bed.component";
import { AdmitRequestDetailComponent } from "./admit-request-detail/admit-request-detail.component";
import { AdmitRequestListComponent } from "./admit-request-list/admit-request-list.component";
import { AdmitRequestComponent } from "./admit-request.component";
import { AdmitRequestRoutingModule } from "./admit-request-routing.module";
import { VerifyPatientComponent } from './verify-patient/verify-patient.component';
import { PatientVerifyComponent } from "@shared/components/feature/patient-verify/patient-verify.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AdmitRequestAccordionComponent } from "./admit-request-detail/admit-request-accordion/admit-request-accordion.component";
import { CurrentBookedBedComponent } from './admit-request-detail/current-booked-bed/current-booked-bed.component';
import { BookBedListComponent } from './admit-request-detail/book-bed-list/book-bed-list.component';
import { AdmitRequestHttpService } from "@shared/services/local-services/http/admit-request-http.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { LabBloodStockHttpService } from "@shared/services/local-services/http/lab-blood-stock-http.service";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { DiagnosisFormatPipe } from "./admit-request-detail/admit-request-accordion/diagnosis-format.pipe";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";

@NgModule({
    providers: [
        OpdWrapperService,
        OpdHttpService,
        StaffWrapperService,
        StaffHttpService,
        PatientWrapperService,
        PatientHttpService,
        NoteAlertWrapperService,
        NoteAlertHttpService,
        AppointmentHttpService,
        AppointmentWrapperService,
        CompanyWrapperService,
        HospitalWrapperService,
        HospitalHttpService,
        HospitalClinicStateService,
        AdmitRequestWrapperService,
        AdmitRequestHttpService,
        WardSetupWrapperService,
        WardSetupHttpService,
        LabBloodStockWrapperService,
        LabBloodStockHttpService,
    ],
    declarations: [
        AdmitRequestComponent,
        AdmitRequestListComponent,
        AdmitRequestDetailComponent,
        VerifyPatientComponent,
        CurrentBookedBedComponent,
        BookBedListComponent,
        VerifyPatientComponent,
        AdmitRequestAccordionComponent,
        CurrentBookedBedComponent,
        AddUpdateAdmitRequestDialogComponent,
        AddBookedBedComponent
    ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        AdmitRequestRoutingModule,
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
        PaitentAdmitRequestBannerComponent,
        BlockInfoComponent,
        BlockEmptyComponent,
        PatientVerifyComponent,
        StepperComponent,
        AccordionModule,
        UpdateAtInfoV2Component,
        ChipSetComponent,
        IsEmptyPipe,
        InputTextareaComponent,
        InputRadioComponent,
        FileUploadV2Component,
        SelectComponent,
        InputDateComponent,
        InputTimeComponent,
        DialogComponent,
        ReactiveFormsModule,
        AvatarComponent,
        LoaderContentComponent,
        ChipComponent,
        BlockInfoDetailComponent,
        TextTitleComponent,
        TextInfoComponent,
        ProgressStatusWrapperComponent,
        DiagnosisFormatPipe,
				PersonComponent
    ]
})
export class AdmitRequestModule {}
