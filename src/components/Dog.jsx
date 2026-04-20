
import { OrbitControls, useGLTF, useTexture, useAnimations } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import gsap from "gsap"
import { useGSAP } from '@gsap/react'
import _ScrollTrigger, { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef } from 'react'



const Dog = () => {


    gsap.registerPlugin(useGSAP())
    gsap.registerPlugin(ScrollTrigger)


    const model = useGLTF("/models/dog.drc.glb")

    /* UseTHREE setting Camera and Gl */
    useThree(({ camera, scene, gl }) => {
        camera.position.z = 0.65
        gl.toneMapping = THREE.ReinhardToneMapping // your webGL renderer show you the 480p quality but you want in HD that why we use this 
        gl.outputColorSpace = THREE.SRGBColorSpace
    })


    /* Animations */
    const { actions } = useAnimations(model.animations, model.scene) // put animation in your scene and in camera to capture the animations

    useEffect(() => {  // this hook helps in to play the animation file name "Take 001" which you can see in "dog drc . gld"
        actions["Take 001"].play()
    }, [actions])


    /* Textures */
    const [normalMap] = (useTexture(["/dog_normals.jpg"])).map(texture => {
        texture.flipY = false // we have to flip texture bcoz when initially texture comes it comes in reverse
        texture.colorSpace = THREE.SRGBColorSpace // enhance texture into UHD 
        return texture;
    })

    const [branchNormalMap, branchMap] = (useTexture(["/branches_normals.jpg", "/branches_diffuse.jpg"])).map(texture => {
        texture.colorSpace = THREE.SRGBColorSpace
        return texture;
    })

    const [
        mat1,
        mat2,
        mat3,
        mat4,
        mat5,
        mat6,
        mat7,
        mat8,
        mat9,
        mat10,
        mat11,
        mat12,
        mat13,
        mat14,
        mat15,
        mat16,
        mat17,
        mat18,
        mat19,
        mat20
    ] = (useTexture([
        "/matcap/mat-1.png",
        "/matcap/mat-2.png",
        "/matcap/mat-3.png",
        "/matcap/mat-4.png",
        "/matcap/mat-5.png",
        "/matcap/mat-6.png",
        "/matcap/mat-7.png",
        "/matcap/mat-8.png",
        "/matcap/mat-9.png",
        "/matcap/mat-10.png",
        "/matcap/mat-11.png",
        "/matcap/mat-12.png",
        "/matcap/mat-13.png",
        "/matcap/mat-14.png",
        "/matcap/mat-15.png",
        "/matcap/mat-16.png",
        "/matcap/mat-17.png",
        "/matcap/mat-18.png",
        "/matcap/mat-19.png",
        "/matcap/mat-20.png"
    ])).map(texture => {
        texture.colorSpace = THREE.SRGBColorSpace // enhance texture into UHD 
        return texture;
    })

    const material = useRef({
        uMatcap1: { value: mat19 },
        uMatcap2: { value: mat2},
        uProgress: { value: 1.0} /* alaways in float */
    })

    /* Material */
    const dogMaterial = new THREE.MeshMatcapMaterial({  // Mesh(Dog) have same material all the time 
        normalMap: normalMap,
        matcap: mat2
    })

    const branchMaterial = new THREE.MeshMatcapMaterial({ // Mesh(Branch) Material 
        normalMap: branchNormalMap,
        map: branchMap
    })

    function onBeforeCompile(shader) {
        shader.uniforms.uMatcapTexture1 = material.current.uMatcap1
        shader.uniforms.uMatcapTexture2 = material.current.uMatcap2
        shader.uniforms.uProgress = material.current.uProgress

        // Store reference to shader uniforms for GSAP animation

        shader.fragmentShader = shader.fragmentShader.replace(
            "void main() {",
            `
        uniform sampler2D uMatcapTexture1;
        uniform sampler2D uMatcapTexture2;
        uniform float uProgress;

        void main() {
        `
        )

        shader.fragmentShader = shader.fragmentShader.replace(
            "vec4 matcapColor = texture2D( matcap, uv );",
            `
          vec4 matcapColor1 = texture2D( uMatcapTexture1, uv );
          vec4 matcapColor2 = texture2D( uMatcapTexture2, uv );
          float transitionFactor  = 0.2;
          
          float progress = smoothstep(uProgress - transitionFactor,uProgress, (vViewPosition.x+vViewPosition.y)*0.5 + 0.5);

          vec4 matcapColor = mix(matcapColor2, matcapColor1, progress );
        `
        )
    }

    dogMaterial.onBeforeCompile = onBeforeCompile

    /* Traversing scene */
    model.scene.traverse((child) => { // traversing everytime the scene 
        if (child.name.includes("DOG")) {
            child.material = dogMaterial
        } else {
            child.material = branchMaterial
        }
    })

    const dogModel = useRef(model) // we save "model" value into dogModel and we animate this dogModel throug GSAP

    useGSAP(() => {

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: "#section-1",
                endTrigger: "#section-4",
                start: "top top",
                end: "bottom bottom",
                scrub: true,
            }
        })


        tl
            .to(dogModel.current.scene.position, {
                z: "-=0.86",
                y: "+=0.2",
            })
            .to(dogModel.current.scene.rotation, {
                x: `+= ${Math.PI / 15}`,
            })
            .to(dogModel.current.scene.rotation, { // where you give "third" tag that animation runs simontaneously
                y: `-=${Math.PI}`,
                x: `+=${Math.PI / 15}`
            }, "third")
            .to(dogModel.current.scene.position, {
                x: "-=0.38",
                z: "+=0.32",
                y: "-=0.035"
            }, "third")


    }, [])



     useEffect(() => {

        document.querySelector(`.title[img-title="background-1"]`).addEventListener("mouseenter", () => { /* mouseenter -> when mouse come on it . it will trigger */
            material.current.uMatcap1.value = mat19
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.35,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.title[img-title="background-2"]`).addEventListener("mouseenter", () => {

            material.current.uMatcap1.value = mat8
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.title[img-title="background-3"]`).addEventListener("mouseenter", () => {

            material.current.uMatcap1.value = mat9
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.title[img-title="background-4"]`).addEventListener("mouseenter", () => {

            material.current.uMatcap1.value = mat12
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.title[img-title="background-5"]`).addEventListener("mouseenter", () => {

            material.current.uMatcap1.value = mat10
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.title[img-title="background-6"]`).addEventListener("mouseenter", () => {

            material.current.uMatcap1.value = mat8
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.title[img-title="background-7"]`).addEventListener("mouseenter", () => {

            material.current.uMatcap1.value = mat13
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })
        document.querySelector(`.titles`).addEventListener("mouseleave", () => { //when mouse leaves then trigger

            material.current.uMatcap1.value = mat2
            
            gsap.to(material.current.uProgress, {
                value: 0.0,
                duration: 0.3,
                onComplete: () => {
                    material.current.uMatcap2.value = material.current.uMatcap1.value
                    material.current.uProgress.value = 1.0
                }
            })
        })

    }, [])



    return (
        <>
            <primitive object={model.scene} position={[0.12, -0.63, 0.25]} rotation={[0, Math.PI / 5.4, 0]} />
            <directionalLight position={[0, 5, 5]} color={0xffffff} intensity={10} />
        </>
    )
}

export default Dog
