# clean geometric redraw of the mark, 2x crop coordinates
def col(l,r,top,beakx,beaky,notch,bot,ls):
    return f'M{r} {bot}V{top+4}C{r} {top+1} {r-2} {top} {r-5} {top}C{r-12} {top+1} {beakx+10} {beaky-6} {beakx} {beaky}C{beakx-1} {beaky+3} {beakx+2} {beaky+4} {l-3} {notch-4}C{l} {notch-1} {l} {notch+3} {l} {notch+8}V{bot}Z'
P={'c1':col(587,607,279,582,287,294,493,0),'c2':col(624,643,222,615,235,242,490,0),'c3':col(661,681,150,651,162,169,489,0),
'arc':'M460 532C528 501 600 485 668 485C738 485 810 501 879 532C811 510 740 498 669 498C598 498 528 510 460 532Z',
'bowl':'M583 44H742C813 44 861 92 861 158C861 224 812 271 736 271H706Q704 271 704 268Q704 264 707 264H730C793 262 833 220 833 158C833 96 793 54 730 54H662C643 54 634 57 637 66C641 76 641 86 639 96C637 74 618 54 583 47Z'}
