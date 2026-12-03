# Generic GPU render worker for Service Road: Blender 5.1.1 Cycles (OptiX/CUDA) on Azure Container Apps serverless T4. Runs any script from the uploaded bundle.
FROM nvidia/cuda:12.4.1-base-ubuntu22.04
ENV DEBIAN_FRONTEND=noninteractive NVIDIA_DRIVER_CAPABILITIES=all NVIDIA_VISIBLE_DEVICES=all
RUN apt-get update && apt-get install -y --no-install-recommends \
      curl ca-certificates xz-utils libxrender1 libxi6 libxkbcommon0 libsm6 libgl1 libegl1 libxxf86vm1 \
      libxfixes3 libxext6 libx11-6 libglu1-mesa libwayland-client0 libdbus-1-3 \
    && rm -rf /var/lib/apt/lists/*
ARG BLENDER=5.1.1
RUN curl -fsSL https://download.blender.org/release/Blender${BLENDER%.*}/blender-${BLENDER}-linux-x64.tar.xz | tar -xJ -C /opt \
    && ln -s /opt/blender-${BLENDER}-linux-x64/blender /usr/local/bin/blender
COPY worker.sh /worker.sh
RUN chmod +x /worker.sh
ENTRYPOINT ["/worker.sh"]
