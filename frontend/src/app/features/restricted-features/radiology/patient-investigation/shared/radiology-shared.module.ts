import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

import { IndicationNoteComponent } from "./indication-note/indication-note.component";
import { ViewOrdersDetailsComponent } from "./view-orders-details/view-orders-details.component";

@NgModule({
	declarations: [ViewOrdersDetailsComponent, IndicationNoteComponent],
	exports: [ViewOrdersDetailsComponent, IndicationNoteComponent],
	imports: [CommonModule, SearchShortcutComponent, InputTextareaComponent, SearchShortcutComponent, TranslocoModule]
})
export class RadiologySharedModule {}
