import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageLayoutsModule } from '../../../../layout/page-layouts/page-layouts.module';
import { HeaderModule } from '../../../../layout/header/header.module';
import { PageModule } from '../../../../layout/page/page.module';
import { PatientBannerModule } from '../patient-banner/patient-banner.module';
import { BreadcrumbComponent } from '../../../../ui/breadcrumb/breadcrumb.component';
import { SubHeaderComponent } from '../../../../layout/sub-header/sub-header.component';
import { StepperComponent } from '../../../../ui/stepper/stepper.component';
import { EntityUpdatedAtInfoComponent } from '../../wrapper/entity-updated-at-info/entity-updated-at-info.component';
import { NoteAlertComponent } from '../../wrapper/note-alert/note-alert.component';
import { ButtonComponent } from '../../../../ui/button/button.component';
import { IconComponent } from '../../../../ui/icon/icon.component';
import { PatientVerifyComponent } from './patient-verify.component';

import { LoaderContentComponent } from "../../../../ui/loaders/loader-content/loader-content.component";
import { PersonComponent } from "../../wrapper/person/person.component";
import { CardComponent } from "../../../../ui/cards/card/card.component";
import { BlockInfoComponent } from "../../../../ui/blocks/block-info/block-info.component";
import { TextInfoComponent } from "../../../../ui/text/text-info/text-info.component";
import { AgeInfoComponent } from "../../wrapper/age-info/age-info.component";
import { ConcealPatientPipe } from "../../../pipes/conceal-patient.pipe";
import { IsEmptyPipe } from "../../../pipes/is-empty.pipe";
import { CommonDatePipe } from "../../../pipes/common-date.pipe";
import { CommonTimePipe } from "../../../pipes/common-time.pipe";
import { RouterModule, Routes } from '@angular/router';

@NgModule({
    declarations: [

    ],
    imports: [
        CommonModule,
        PageLayoutsModule,
        HeaderModule,
        PageModule,
        PatientBannerModule,
        BreadcrumbComponent,
        SubHeaderComponent,
        StepperComponent,
        EntityUpdatedAtInfoComponent,
        NoteAlertComponent,
        ButtonComponent,
        IconComponent,
        LoaderContentComponent,
        PersonComponent,
        CardComponent,
        BlockInfoComponent,
        TextInfoComponent,
        AgeInfoComponent,
        ConcealPatientPipe,
        IsEmptyPipe,
        CommonDatePipe,
        CommonTimePipe,
        RouterModule
    ]
})
export class PatientVerifyModule { }
