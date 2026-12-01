import { of } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectionStrategy, Component, TemplateRef, ViewChild } from "@angular/core";
import { MatTabsModule } from "@angular/material/tabs";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

@Component({
	selector: "app-tabs-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, CardInnerComponent, TabLinksModule, MatTabsModule, TabComponent],
	templateUrl: "./tabs-demo.component.html",
	styleUrls: ["./tabs-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class TabsDemoComponent implements AfterViewInit {
	@ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;
	@ViewChild("tab2Label") tab2LabelTemplateRef: TemplateRef<any>;
	@ViewChild("tab3") tab3TemplateRef: TemplateRef<any>;

	tabs: ITab[] = [];

	ngAfterViewInit() {
		this.tabs = [
			{ label$: of("Tab 1"), contentTemplate: this.tab1TemplateRef },
			{
				labelTemplate: this.tab2LabelTemplateRef,
				contentTemplate: this.tab2TemplateRef
			},
			{ label$: of("Tab 3"), contentTemplate: this.tab3TemplateRef }
		];
	}
}
