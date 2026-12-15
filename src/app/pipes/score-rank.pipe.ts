import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'scoreRank',
    standalone: true
})
export class ScoreRankPipe implements PipeTransform {
    transform(value: number): string {
        if (value <= 0) return "Any Rank";

        return "Rank " + value;
    }
}