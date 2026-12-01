import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MedicalPackageCatalogRoutingModule } from './medical-package-catalog-routing.module';
import { MedicalPackageCatalogLayoutComponent } from './medical-package-catalog-layout/medical-package-catalog-layout.component';

import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";


@NgModule({
  declarations: [
    MedicalPackageCatalogLayoutComponent,   
  ],
  imports: [
    CommonModule,
    MedicalPackageCatalogRoutingModule,   
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TranslocoModule,
		BreadcrumbV2Component
  ]
})
export class MedicalPackageCatalogModule { }
