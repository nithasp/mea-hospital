import { CommonModule } from "@angular/common";
import {
	AfterContentInit,
	ChangeDetectionStrategy,
	Component,
	ContentChild,
	ElementRef,
	Input,
	ViewChild
} from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-block-info",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./block-info.component.html",
	styleUrls: ["./block-info.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class BlockInfoComponent extends BaseUiComponent {
	@Input() isBlockContent: boolean = true;
	@Input() isShowFooter: boolean = false;
	@Input() isCustomContent: boolean = false;
	@Input() isTitleGrow: boolean = false;
  @Input() parentClass: string = '';
  @Input() contentClass: string = '';
}
