#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <opencore-amrnb/interf_enc.h>

int main(int argc, char** argv) {
    if (argc != 3) {
        fprintf(stderr, "Usage: %s input.pcm output.amr\n", argv[0]);
        return 1;
    }

    FILE* in = fopen(argv[1], "rb");
    if (!in) {
        perror("open input");
        return 1;
    }

    FILE* out = fopen(argv[2], "wb");
    if (!out) {
        perror("open output");
        fclose(in);
        return 1;
    }

    static const unsigned char amrHeader[] = { '#', '!', 'A', 'M', 'R', '\n' };
    if (fwrite(amrHeader, 1, sizeof(amrHeader), out) != sizeof(amrHeader)) {
        perror("write header");
        fclose(in);
        fclose(out);
        return 1;
    }

    void* encoder = Encoder_Interface_init(0);
    if (!encoder) {
        fprintf(stderr, "failed to init AMR encoder\n");
        fclose(in);
        fclose(out);
        return 1;
    }

    short pcm[160];
    unsigned char amr[32];

    while (1) {
        size_t readCount = fread(pcm, sizeof(short), 160, in);
        if (readCount == 0) {
            break;
        }
        if (readCount < 160) {
            memset(pcm + readCount, 0, (160 - readCount) * sizeof(short));
        }

        int encoded = Encoder_Interface_Encode(encoder, MR122, pcm, amr, 0);
        if (encoded <= 0) {
            fprintf(stderr, "encode failed\n");
            Encoder_Interface_exit(encoder);
            fclose(in);
            fclose(out);
            return 1;
        }

        if (fwrite(amr, 1, (size_t)encoded, out) != (size_t)encoded) {
            perror("write frame");
            Encoder_Interface_exit(encoder);
            fclose(in);
            fclose(out);
            return 1;
        }

        if (readCount < 160) {
            break;
        }
    }

    Encoder_Interface_exit(encoder);
    fclose(in);
    fclose(out);
    return 0;
}
