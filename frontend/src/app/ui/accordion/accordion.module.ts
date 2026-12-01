import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatExpansionModule } from "@angular/material/expansion";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

import { ExpansionPanelComponent } from "./expansion-panel/expansion-panel.component";
import { AccordionComponent } from "./accordion.component";
import { UpdateAtInfoV2Component } from "../../shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";

@NgModule({
    declarations: [AccordionComponent, ExpansionPanelComponent],
    exports: [AccordionComponent, ExpansionPanelComponent],
    imports: [CommonModule, MatExpansionModule, ButtonComponent, IconComponent, UpdateAtInfoV2Component]
})
export class AccordionModule {}
