import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-truncated-text",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./truncated-text.component.html",
	styleUrls: ["./truncated-text.component.scss"],
	providers: []
})
export class TruncatedTextComponent extends BaseUiComponent implements OnInit, OnChanges {
	@Input() text: string = "";
	@Input() limit: number = 100;
	@Input() textClass: string = "";
	@Input() showMoreClass: string = "text-primary-default";
	@Input() showMore: boolean = false;
	@Input() showMoreText: string = "SHOW MORE";
	@Input() hideText: string = "HIDE";

	displayText: string = "";

	get showMoreButton() {
		return this.displayText.length >= this.limit;
	}

	ngOnInit(): void {
		this.displayText = this.text;
		this.updateDisplayText();
	}

	ngOnChanges(): void {
		this.showMore = false;
		this.updateDisplayText();
	}

	toggleShowMore(): void {
		this.showMore = !this.showMore;
		this.updateDisplayText();
	}

	private updateDisplayText(): void {
		this.displayText = this.showMore ? this.text : this.displayText.substring(0, this.limit);
	}
}
